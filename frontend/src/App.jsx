import React, { useState } from "react";
import LandingPage from "./pages/LandingPage";
import PredictionForm from "./pages/PredictionForm";
import ResultsDashboard from "./pages/ResultsDashboard";

/**
 * Root application component.
 * Manages simple page state: landing → form → results → (back to form)
 */
export default function App() {
  const [page, setPage] = useState("landing"); // landing | form | results
  const [prediction, setPrediction] = useState(null); // { result, formData }

  const handleResult = (data) => {
    setPrediction(data);
    setPage("results");
  };

  const handleRetry = () => {
    setPrediction(null);
    setPage("form");
  };

  return (
    <div className="font-body">
      {page === "landing" && (
        <LandingPage onStart={() => setPage("form")} />
      )}
      {page === "form" && (
        <PredictionForm onResult={handleResult} />
      )}
      {page === "results" && prediction && (
        <ResultsDashboard
          result={prediction.result}
          formData={prediction.formData}
          onRetry={handleRetry}
        />
      )}
    </div>
  );
}
