import * as Yup from 'yup';

export const messageRequired = fieldName => Yup.string().required(`${fieldName} is required`);
