import { useState } from 'react';
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa';

const usePasswordToggle = () => {
  const [visible, setVisible] = useState(false);

  const toggleVisibility = () => {
    setVisible((visible) => !visible);
  };

  const InputType = visible ? 'text' : 'password';
  const Icon = visible ? (
    <FaRegEyeSlash size="22" color="gray" className="absolute m-2 mr-2" onClick={toggleVisibility} />
  ) : (
    <FaRegEye size="22" color="gray" className="absolute m-2 mr-2" onClick={toggleVisibility} />
  );

  return [InputType, Icon];
};

export default usePasswordToggle;
