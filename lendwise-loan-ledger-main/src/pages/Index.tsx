import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { LoanForm } from "@/components/LoanForm";
import { PaymentForm } from "@/components/PaymentForm";
import { LoanLedger } from "@/components/LoanLedger";
import { AccountOverview } from "@/components/AccountOverview";
import { initializeSampleData } from "@/lib/storage";

const Index = () => {
  const [activeTab, setActiveTab] = useState("lend");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    initializeSampleData();
  }, []);

  const handleDataChange = () => {
    setRefreshKey(prev => prev + 1);
  };

  const renderContent = () => {
    switch (activeTab) {
      case "lend":
        return <LoanForm onLoanCreated={handleDataChange} />;
      case "payment":
        return <PaymentForm onPaymentMade={handleDataChange} />;
      case "ledger":
        return <LoanLedger key={refreshKey} />;
      case "overview":
        return <AccountOverview key={refreshKey} />;
      default:
        return <LoanForm onLoanCreated={handleDataChange} />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      <div className="max-w-6xl mx-auto">
        {renderContent()}
      </div>
    </Layout>
  );
};

export default Index;