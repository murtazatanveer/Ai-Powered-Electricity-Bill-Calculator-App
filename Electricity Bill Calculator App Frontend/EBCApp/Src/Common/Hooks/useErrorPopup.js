import { useCallback, useState } from "react";

const INITIAL_STATE = {
  visible: false,
  title: "",
  message: "",
};

const useErrorPopup = () => {
  const [errorPopup, setErrorPopup] = useState(INITIAL_STATE);

  const showError = useCallback((title, message) => {
    setErrorPopup({ visible: true, title, message });
  }, []);

  const closeErrorPopup = useCallback(() => {
    setErrorPopup(INITIAL_STATE);
  }, []);

  return {
    errorPopup,
    showError,
    closeErrorPopup,
  };
};

export default useErrorPopup;
