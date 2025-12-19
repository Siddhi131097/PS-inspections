import axios, {AxiosError} from 'axios';
import config from '../config';

const getLabelTranslation = async () => {
  try {
    let response = await axios.get(config.translation);
    if (response.status === 200) {
      return response.data;
    }
  } catch (error) {
    throw error;
  }
};

const getCompanies = async() =>{
  try{
    let response = await axios.get(config.companies);
    if (response.status === 200) {
      return response.data;
    }
  }catch(error){
    console.log("error", error)
    throw error
  }
}

const TranslationServices = {
  getLabelTranslation,
  getCompanies
};

export default TranslationServices;
