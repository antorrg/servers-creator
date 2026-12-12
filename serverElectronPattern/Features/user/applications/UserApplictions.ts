import { UuidHandler } from '../../../Shared/Utils/UuidHandler.js'
import { parseCountryCode } from '../../../Shared/Utils/parseCountryCode.js'

export class UserApplications{
  static Id(prop:string){
    if(!prop || typeof(prop) !== 'string'|| !UuidHandler.idValidator(prop)){
      throw new Error('Invalid userId format')
    }
    return prop
  }

  static Email(prop:string){
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if(!prop || typeof(prop) !== 'string'|| !regexEmail.test(prop)){
      throw new Error('Invalid email format')
    }
    return prop.toLowerCase()
  }
  static UserCountry(prop:string){
    if(!prop || prop === undefined){throw new Error('Missing country')}
    const countryCode = parseCountryCode(prop)
    if(!countryCode){throw new Error('Invalid country code')}
    return countryCode
  }
  static DocumentType(prop:string){
    if(!prop || prop === undefined){throw new Error('Missing document type')}
    if(typeof(prop) !== 'string'){throw new Error('Invalid document type format')}
    const value = prop.trim().toUpperCase()
    const allowedTypes:string[] = ['DNI', 'LE', 'LC']
    if(!value || !allowedTypes.includes(value)){
      throw new Error('Invalid document type format')
    }
    return value
  }
  static DocumentNumber(prop:string){
    if(!prop || prop === undefined){throw new Error('Missing document number')}
    if(typeof(prop) !== 'string'){ throw new Error('Invalid document number format')}
    const value = prop.trim()
    if(value.length < 7 || value.length > 9){
      throw new Error('Invalid document number format')
    }
    return value
  }
  static Role(prop:string){
    if(!prop || typeof(prop) !== 'string') throw new Error('Missing or invalid role')
    const role = prop.trim().toUpperCase()
     const allowed = ['PROPIETARIO', 'PROFESIONAL', 'SECRETARIO']
     if(!allowed.includes(role)){
      throw new Error('Invalid role')
    }
    return role
  }

  static Specialty(prop: string) {
    if (!prop || typeof prop !== 'string') throw new Error('Missing specialty');
    const value = prop.trim();
    if (value.length < 3) {
      throw new Error('Invalid specialty format');
    }
    return value;
  }

  static RegistrationType(prop: string) {
    if (!prop || typeof prop !== 'string') throw new Error('Missing registration type');
    const value = prop.trim().toUpperCase();
    const allowedTypes = ['MN', 'MP'];
    if (!allowedTypes.includes(value)) {
      throw new Error('Invalid registration type');
    }
    return value;
  }

  static Jurisdiction(prop: string) {
    if (!prop || typeof prop !== 'string') throw new Error('Missing jurisdiction');
    const value = prop.trim().toUpperCase();
    const allowedJurisdictions = [
      'NACIONAL',
      'CABA',
      'BA',
      'CA',
      'CH',
      'CT',
      'CB',
      'CR',
      'ER',
      'FO',
      'JY',
      'LP',
      'LR',
      'MZ',
      'MI',
      'NQ',
      'RN',
      'SA',
      'SJ',
      'SL',
      'SC',
      'SF',
      'SE',
      'TF',
      'TU'
    ];
    if (!allowedJurisdictions.includes(value)) {
      throw new Error('Invalid jurisdiction code');
    }
    return value;
  }

  static RegistrationNumber(prop: string) {
    if (!prop || typeof prop !== 'string') throw new Error('Missing registration number');
    const value = prop.trim();
    if (value.length < 2) {
      throw new Error('Invalid registration number');
    }
    return value;
  }
}

