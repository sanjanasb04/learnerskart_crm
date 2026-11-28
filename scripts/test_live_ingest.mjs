async function testLiveLead() {
  const payload = {
    fullName: "Kavya Ramesh",
    email: "kavya.ramesh@testlearner.in",
    phoneNumber: "+91 98445 91589",
    courseName: "PMP® - Project Management Professional",
    leadSource: "WEBSITE",
    notes: "Downloaded PMP syllabus from website test",
    landingPageUrl: "https://www.learnerskart.com/courses/pmp"
  };

  console.log("Sending payload to https://crm.learnerskart.com/api/lead-capture ...");
  const res = await fetch("https://crm.learnerskart.com/api/lead-capture", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  console.log("Response status:", res.status);
  console.log("Response body:", JSON.stringify(data, null, 2));
}

testLiveLead().catch(console.error);
