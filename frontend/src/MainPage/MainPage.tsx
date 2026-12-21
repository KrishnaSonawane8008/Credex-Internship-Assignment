import React, { useState } from "react";
import LeftSidePanel from "./LeftSidePanel";
import ContentSection from "./ContentSection";
import ChatBar, { type WorkloadFormValues } from "./ChatBar";
import ReportView, { type CalculateResult } from "../ReportComponents/ReportView";
import { reportsService } from "../services/reportService";
import { useLocation } from "react-router";

const MainPage: React.FC = () => {
  const userName = "User 1";
  const [prefillForm, setPrefillForm] = useState<Partial<WorkloadFormValues> | null>(
    null
  );
  const [prefillKey, setPrefillKey] = useState<number>(0);
  const [report, setReport] = useState<CalculateResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const location = useLocation();
  const { username, useremail } = location.state || {};


  const onSendMessage = async (_message: string) => {
    // Wire plain-English intake here when ready, then:
    // setPrefillForm(extractedValues);
    // setPrefillKey((prev) => prev + 1);
  };

  const onSubmitForm = async (values: WorkloadFormValues) => {
    setError(null);
    try {
      const response = (await reportsService.calculate(values)) as CalculateResult;
      setReport(response);
      setPrefillForm(null);
    } catch (err) {
      console.error("Error during sending form: ", err);
      setError("Failed to calculate workload report. Please try again.");
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-950 text-slate-100">
      <LeftSidePanel userName={username || userName} />

      <main className="flex w-full min-w-0 flex-1 flex-col overflow-hidden">
        <ContentSection>
          {/* {error && (
            <div
              role="alert"
              className="mx-auto mb-4 max-w-5xl rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
            >
              {error}
            </div>
          )} */}

          {report && <ReportView report={report} />}
        </ContentSection>

        <ChatBar
          prefillForm={prefillForm}
          prefillKey={prefillKey}
          onSendMessage={onSendMessage}
          onSubmitForm={onSubmitForm}
        />
      </main>
    </div>
  );
};

export default MainPage;
