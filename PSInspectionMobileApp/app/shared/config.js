import {MAP_BASE_URL} from './constant';

const baseUrl = 'https://graphql.psenergy.au/';
export const webhookUrl = 'https://webhook.psenergy.au/';

export const WebUrl = 'https://psenergy.au';
// export const SIMPRO_ACCESS_TOKEN = '0a4b010c1feb3692303629e095d71fbf31fa5ee6';
export const SIMPRO_BASE_URL = 'https://psenergy.simprosuite.com/api/'
export const SIMPRO_COMPANY_ID = 0;
export const SUPPORT_EMAIL = "info@psenergy.au";
export const STATIC_STATUS_CODE = 139;

const config = {
  addDeviceId: baseUrl + "add-deviceId",
  translation: 'https://api.npoint.io/1e601752fe32d8fb97fd',
  login: baseUrl + 'login',
  geoCoder: `${MAP_BASE_URL}/geocode/json`,
  fetchSuggestions: `${MAP_BASE_URL}/place/autocomplete/json`,
  fetchPlaceDetails: `${MAP_BASE_URL}/place/details/json`,
  resetPassword: baseUrl + 'reset-password',
  setPassword: baseUrl + 'set-password',
  registerUser: baseUrl + 'register-user',
  sendEmail: baseUrl + 'send-email',
  uploadFile: baseUrl + 'fileupload',
  removeFile: baseUrl + 'fileremove',
  resetOtp: baseUrl + 'resend-otp',
  otpVerification: baseUrl + 'otp-verification',
  filter: baseUrl + 'jobs/nearby',
  inspectorFilter: baseUrl + 'inspectors/nearby',
  oneSignalAppId: 'b2e19875-01fb-472b-8651-a17fe89e8260',
  companies: SIMPRO_BASE_URL + 'v1.0/companies/',
  sendNotification: baseUrl + 'send-notification',
  generateToken: baseUrl + 'generate-token',
  faq: 'https://api.npoint.io/7d1714a76d7f205f8b20',
  getSimproDetails: baseUrl + 'simpro-details',
  checkUser: baseUrl + 'users/check-existence',
  updateNote: webhookUrl + 'jobs/job-notes',
  filterJobs : baseUrl + 'filter/jobs',
  customerJobs: baseUrl + 'customers/jobs',
  customerSearch: baseUrl + 'inspectors/search/jobs'
};

export default config;