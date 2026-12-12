import Database from 'better-sqlite3'
import { generateTypes } from './generateTypes'

export interface Table {
    name: string
    sql: string
    deps: string[]
}

export interface SyncOptions {
    force?: boolean
}

export interface ISqliteDb {
    path: string;
    tables: Table[];
    db: Database.Database;
    authenticate(): boolean;
    sync(options?: SyncOptions): void;
}

export class SqliteDb implements ISqliteDb {
    path: string
    tables: Table[]
    db: Database.Database

    constructor(path: string, tables: Table[]) {
        this.path = path
        this.tables = tables
        // In-memory db can be initiated passing ':memory:'
        this.db = new Database(this.path)//, { verbose: console.log }) // Remove verbose in prod if noisy
        // Enables foreign keys in SQLite
        this.db.pragma('foreign_keys = ON');
        
        // Activar modo WAL (Write-Ahead Logging) para mejor rendimiento en red/concurrencia
        this.db.pragma('journal_mode = WAL');
    }

    authenticate(): boolean {
            const stmt = this.db.prepare('SELECT 1 as status')
            const result = stmt.get()
            if (result) {
                return true
            } else {
                throw new Error('Database file could not be read properly')
            }
    }

    sync(options: SyncOptions = {}): void {
        const orderedTables = this.sortTablesByDeps(this.tables)
        const { force = false } = options

        if (force) {
            console.log('🧨 Dropping tables...')
            // Reverse order for dropping
            for (const table of [...orderedTables].reverse()) {
                // SQLite uses IF EXISTS naturally
                this.db.exec(`DROP TABLE IF EXISTS ${table.name};`)
            }
        }

        console.log('📐 Creating tables...')
        for (const table of orderedTables) {
            this.db.exec(table.sql)
        }
        this.ensureUsersSchema()

        console.log('✅ Sync complete')
        
        // Generate typescript definitions after sync
        generateTypes(this.db)
    }

    private ensureUsersSchema(): void {
        const hasUsers = this.db
            .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'")
            .get();
        if (!hasUsers) return;

        const columns = this.db.prepare('PRAGMA table_info(users)').all() as Array<{ name: string }>;
        const colNames = new Set(columns.map(c => c.name));

        if (!colNames.has('user_country')) {
            this.db.exec("ALTER TABLE users ADD COLUMN user_country TEXT NOT NULL DEFAULT 'AR';");
        }
        if (!colNames.has('document_type')) {
            this.db.exec("ALTER TABLE users ADD COLUMN document_type TEXT NOT NULL DEFAULT 'DNI';");
        }
        if (!colNames.has('document_number')) {
            this.db.exec("ALTER TABLE users ADD COLUMN document_number TEXT NOT NULL DEFAULT '';");
        }
        this.db.exec(
            "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_country_doc ON users(user_country, document_type, document_number) WHERE document_number != '';"
        );

        const hasProf = this.db
            .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='professional_registrations'")
            .get();
        if (hasProf) {
            const profCols = this.db.prepare('PRAGMA table_info(professional_registrations)').all() as Array<{ name: string }>;
            const profColNames = new Set(profCols.map(c => c.name));
            if (!profColNames.has('user_id')) {
                this.db.exec("ALTER TABLE professional_registrations ADD COLUMN user_id TEXT NOT NULL DEFAULT '';");
            }
            if (!profColNames.has('specialty')) {
                this.db.exec("ALTER TABLE professional_registrations ADD COLUMN specialty TEXT NOT NULL DEFAULT '';");
            }
            if (!profColNames.has('deleted_at')) {
                this.db.exec("ALTER TABLE professional_registrations ADD COLUMN deleted_at DATETIME DEFAULT NULL;");
            }
        }
    }

    private sortTablesByDeps(tables: Table[]): Table[] {
        const sorted: Table[] = []
        const visited = new Set<string>()

        const visit = (table: Table) => {
            if (visited.has(table.name)) return
            visited.add(table.name)

            table.deps.forEach(depName => {
                const dep = tables.find(t => t.name === depName)
                if (!dep) throw new Error(`Missing dependency ${depName}`)
                visit(dep)
            })

            sorted.push(table)
        }

        tables.forEach(visit)
        return sorted
    }
}
