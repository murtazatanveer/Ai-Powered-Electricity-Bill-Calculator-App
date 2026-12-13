import { useEffect, useState } from "react";

import useTariffRatesQuery from "../../Common/Hooks/useTariffRatesQuery";

const useTariffRatesScreen = () => {
  const { data: tariff = null, isLoading, error } = useTariffRatesQuery();
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (error && !error.aborted) {
      setLoadError(
        error.message || "Could not load tariff rates. Please try again.",
      );
    } else if (tariff) {
      setLoadError("");
    }
  }, [error, tariff]);

  const categories = tariff
    ? [
        { key: "lifeline", slabs: tariff.lifeline || [] },
        { key: "protected", slabs: tariff.protected || [] },
        { key: "unprotected", slabs: tariff.unprotected || [] },
      ].filter((c) => c.slabs.length > 0)
    : [];

  return {
    tariff,
    categories,
    isLoading,
    loadError,
    setLoadError,
  };
};

export default useTariffRatesScreen;
