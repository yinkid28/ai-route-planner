// src/pages/Terms.jsx
import React from "react";
import LegalPage from "../components/Common/LegalPage";

function Terms() {
  return (
    <LegalPage title="Terms of Service" lastUpdated="Dec 31, 2026">
      <p>
        Welcome to OptiRoute AI. By creating an account or using the service, you agree to these
        Terms of Service. Please read them carefully.
      </p>
      <h2 className="text-lg font-semibold text-[#17150F] mt-2">1. Using the service</h2>
      <p>
        OptiRoute AI provides AI-assisted route planning and navigation suggestions. You are
        responsible for keeping your account credentials secure and for all activity under your
        account.
      </p>
      <h2 className="text-lg font-semibold text-[#17150F] mt-2">2. Acceptable use</h2>
      <p>
        You agree not to misuse the service, attempt to disrupt it, or use it for any unlawful
        purpose. Route suggestions are provided for convenience and should not replace your own
        judgment while travelling.
      </p>
      <h2 className="text-lg font-semibold text-[#17150F] mt-2">3. Content & data</h2>
      <p>
        Trip and chat data you provide are used to deliver and improve the service, subject to our{" "}
        Privacy Policy.
      </p>
      <h2 className="text-lg font-semibold text-[#17150F] mt-2">4. Disclaimer</h2>
      <p>
        The service is provided "as is" without warranties of any kind. OptiRoute AI is not liable
        for decisions made based on route suggestions.
      </p>
      <p className="text-[#8A8373]">
        This is placeholder legal text for development. Replace it with your organization's reviewed
        Terms of Service before launch.
      </p>
    </LegalPage>
  );
}

export default Terms;
