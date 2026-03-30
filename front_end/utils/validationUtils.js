import axios from "axios";

export const fetchValidationData = async () => {
  try {
    axios.defaults.withCredentials = true;
    const response = await axios.get("http://localhost:4000/validation/ocr_user");
    const data = response.data;
    console.log(data);
    const validationData = {
      isValidData : '',
      firstnameValid: data.user[0].verified_firstname,
      lastnameValid: data.user[0].verified_lastname,
      cinValid: data.user[0].verified_cin,
      faceMatched: data.user[0].face_matched,
      message: data.validation && data.validation.status === 400 ? data.validation.message : ''
    };
    return validationData;
  } catch (error) {
    console.log(error);
    return null;
  }
};
