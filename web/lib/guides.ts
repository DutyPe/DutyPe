export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface CareerGuide {
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  readTime: string;
  publishedAt: string;
  updatedAt: string;
  description: string;
  intro: string;
  sections: GuideSection[];
}

export const CAREER_GUIDES: CareerGuide[] = [
  {
    slug: "daily-wage-and-warehouse-salary-guide-india",
    title: "Daily Wage & Warehouse Salary Guide in India (2026 Breakdown)",
    shortTitle: "Daily Wage & Warehouse Salary Guide (2026)",
    category: "Wages & Pay",
    readTime: "6 min read",
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-07",
    description:
      "Realistic daily and monthly earnings breakdown for warehouse pickers, packers, delivery partners, drivers, and retail helpers across Indian metro and Tier-2 cities.",
    intro:
      "Understanding fair local pay rates before accepting a shift protects workers from underpayment and helps small businesses set realistic budgets. Across India, wages for warehouse, delivery, driving, and helper roles depend on city tier, shift timing, overtime rules, and whether statutory benefits such as PF and ESIC are included.",
    sections: [
      {
        heading: "1. Warehouse Picker, Packer & Loader Earnings",
        paragraphs: [
          "E-commerce fulfillment centers, quick-commerce dark stores, and third-party logistics (3PL) hubs in cities such as Bengaluru, Hyderabad, Delhi NCR, Mumbai, Pune, Chennai, and Ahmedabad hire thousands of pickers, packers, scanners, and loaders every week.",
          "For daily-shift or temporary seasonal workers, standard 8-to-9 hour shifts typically pay ₹550 to ₹850 per day in metro hubs and ₹450 to ₹650 per day in Tier-2 cities. Night-shift allowances usually add ₹100 to ₹150 per shift.",
          "Full-time on-roll warehouse associates generally earn ₹14,000 to ₹22,000 per month in-hand, with overtime paid at 1.5x to 2x the hourly base rate during festival sales."
        ],
        bullets: [
          "Entry-level Picker / Packer (Metro): ₹15,000 – ₹21,000/month + attendance bonus",
          "Entry-level Picker / Packer (Tier-2): ₹11,500 – ₹16,500/month",
          "Same-day Loader / Unloader Shift: ₹600 – ₹950 per 8-hour shift",
          "Forklift / Reach-Truck Operator: ₹20,000 – ₹28,000/month (requires valid license/certification)"
        ]
      },
      {
        heading: "2. Local Delivery & Quick-Commerce Rider Pay",
        paragraphs: [
          "Last-mile delivery riders work across food delivery, 10-minute grocery dark stores, pharmacy chains, and e-commerce parcel hubs. Earnings combine a base order payout, distance pay, peak-hour surge incentives, and weekly attendance targets.",
          "Before comparing monthly numbers, riders should always separate gross payout from net take-home income after deducting fuel, bike servicing, and phone data costs."
        ],
        bullets: [
          "Full-time Bike Delivery Rider (8–10 hrs/day): ₹18,000 – ₹28,000/month gross; ₹14,000 – ₹22,000/month net after fuel",
          "Part-time Evening / Weekend Rider (4–5 hrs/day): ₹9,000 – ₹14,000/month",
          "EV Scooter / Company-Provided Van Helper: ₹15,000 – ₹21,000/month with lower or zero fuel expense"
        ]
      },
      {
        heading: "3. Commercial & Personal Driver Salaries",
        paragraphs: [
          "Drivers holding a valid LMV or Commercial Transport (Badge) license remain in steady demand for families, clinics, delivery vans, and corporate fleets. Pay varies strongly with duty hours and outstation allowances.",
          "Personal family car drivers working 10-hour daytime schedules in metro cities typically earn ₹18,000 to ₹26,000 per month. Commercial LCV/pickup drivers (Tata Ace, Bolero Pickup) earn ₹16,000 to ₹24,000 per month, while heavy-vehicle drivers earn ₹24,000 to ₹35,000+ plus daily food allowance (bhatta)."
        ]
      },
      {
        heading: "4. Shop Helpers, Security Guards & Housekeeping Staff",
        paragraphs: [
          "Neighborhood retail stores, medical shops, restaurants, hostels, and offices rely on local helpers, security guards, and cleaning staff. These roles offer shorter commutes—often within 2 to 5 km of home—which saves ₹1,500 to ₹3,000 every month in travel costs.",
          "Retail and godown helpers typically earn ₹11,000 to ₹17,000 per month. Unarmed security guards on 8-hour shifts earn ₹12,000 to ₹18,000 per month (higher for 12-hour shifts with overtime), while housekeeping and domestic staff earn ₹10,000 to ₹18,000 depending on hours and duties."
        ]
      },
      {
        heading: "5. Checklist Before Accepting Any Shift or Job Offer",
        paragraphs: [
          "Never accept a verbal promise without confirming the exact payout structure. Ask whether the quoted figure is gross or in-hand after PF/ESIC deductions, confirm the payout day (same-day UPI/cash, weekly Monday/Friday, or 1st–7th of the month), and clarify overtime and weekly-off rules."
        ],
        bullets: [
          "Confirm exact shift start/end times and break duration",
          "Verify whether PF/ESIC or uniform charges apply",
          "Ensure zero registration fees or security deposits are requested"
        ]
      }
    ]
  },
  {
    slug: "how-to-avoid-job-scams-india",
    title: "How to Avoid Fake Job Scams & Agent Fraud in India",
    shortTitle: "How to Avoid Job Scams in India",
    category: "Worker Safety",
    readTime: "6 min read",
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-07",
    description:
      "Recognize red flags of fake recruiters, understand why workers should never pay registration or security deposits, and learn how to verify genuine employers.",
    intro:
      "Every year, thousands of job seekers looking for warehouse, airport ground staff, delivery, data entry, or factory jobs lose hard-earned money to fake placement agents. Knowing the exact warning signs of recruitment fraud lets you protect yourself, your family, and your personal documents.",
    sections: [
      {
        heading: "1. The Golden Rule: Never Pay Money to Get a Job",
        paragraphs: [
          "Legitimate employers and verified hiring platforms never charge candidates a registration fee, form fee, ID card fee, training deposit, or uniform security deposit before joining. If anyone asks you to transfer ₹200, ₹500, or ₹2,500 via UPI before an interview or offer letter, it is almost certainly a scam.",
          "Even when companies provide safety shoes or uniforms, genuine employers issue them at the workplace after onboarding or deduct a small, transparent amount from your first earned salary—never via advance UPI transfer to a personal mobile number."
        ]
      },
      {
        heading: "2. Common Job Scam Tactics in India",
        paragraphs: [
          "Scammers frequently impersonate well-known logistics companies, airports, telecom brands, or government contractors on social media reels and messaging groups. Watch out for these common patterns:"
        ],
        bullets: [
          "Urgent 'Seat Booking' Fees: Claiming only 2 vacancies are left and asking for ₹499 via QR code to lock your interview slot.",
          "Fake Airport / Metro / Work-From-Home Offers: Promising ₹35,000–₹45,000/month for 10th-pass packing or typing work from home with zero interview.",
          "Paid Medical or Document Verification: Sending you to an unverified clinic or asking for money to 'verify' Aadhaar/Police clearance online.",
          "OTP & Bank Account Hijacking: Asking for your UPI PIN, bank OTP, or screen-sharing app access under the excuse of 'salary account setup'."
        ]
      },
      {
        heading: "3. How to Verify a Genuine Employer Before Visiting",
        paragraphs: [
          "Before traveling to an interview or sharing document copies, take two minutes to run basic checks. A real business or warehouse supervisor will always answer clear questions about the workplace address, shift hours, and job duties.",
          "Search the company name and exact industrial area or shop address on Google Maps. Check if the person calling you can share the official gate/office address and let you attend an in-person interview at the actual work site rather than meeting at a bus stop or random tea stall."
        ],
        bullets: [
          "Verify the exact business name, shop/warehouse landmark, and interview timing",
          "Do not share original Aadhaar, PAN, or educational certificates unless you are joining on-roll and receive an acknowledgement",
          "Never install remote-control apps (AnyDesk, TeamViewer) or share banking OTPs during hiring"
        ]
      },
      {
        heading: "4. What to Do If Someone Demands Money or Threatens You",
        paragraphs: [
          "If a recruiter or employer demands money at any stage, stop communication immediately, block the number, and report the listing inside the DutyPe app or by emailing support@dutype.in with screenshots.",
          "If you have already been defrauded financially via UPI or bank transfer, report it immediately on India's National Cyber Crime Helpline by calling 1930 or filing a complaint at cybercrime.gov.in within the first few hours to maximize the chance of freezing the scammer's account."
        ]
      }
    ]
  },
  {
    slug: "documents-needed-for-factory-and-warehouse-jobs",
    title: "Documents Needed for Factory, Logistics & Warehouse Jobs in India",
    shortTitle: "Documents Checklist for Factory & Warehouse Jobs",
    category: "Onboarding Checklist",
    readTime: "5 min read",
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-07",
    description:
      "Complete onboarding checklist covering Aadhaar, PAN, bank passbook, UPI details, UAN/ESIC basics, and educational certificates for plant and warehouse hiring.",
    intro:
      "Many workers miss out on same-day joining or on-roll factory offers simply because a required photocopy or bank detail is missing at the interview gate. Keeping a clean document folder ready—both physically and on your phone—helps you join immediately without extra trips.",
    sections: [
      {
        heading: "1. Mandatory Identity & Age Verification Documents",
        paragraphs: [
          "Under Indian labor compliance rules, factories, warehouses, and delivery networks must verify that every worker is at least 18 years old and has valid government-issued photo identification.",
          "Your Aadhaar Card (linked to your active mobile number for e-KYC) and PAN Card are the two primary documents requested by almost every HR desk. Keep 3 to 4 clear photocopies ready along with 4 recent passport-size photographs."
        ],
        bullets: [
          "Aadhaar Card (original for verification + 3 photocopies)",
          "PAN Card (required for salary TDS compliance and formal payroll)",
          "4 Passport-size color photographs",
          "Active mobile number linked with Aadhaar for OTP verification"
        ]
      },
      {
        heading: "2. Bank Account & UPI Details for Salary Payouts",
        paragraphs: [
          "For formal monthly payroll jobs, HR requires your personal savings bank account details so salary is credited directly via NEFT/IMPS—never into a friend's or relative's account. Carry a clear photocopy of the first page of your bank passbook or a cancelled cheque showing your Name, Account Number, and IFSC Code.",
          "For same-day daily-wage shifts, employers usually pay via cash or UPI at the end of the shift. Make sure your UPI ID is active and linked to your own bank account before starting."
        ]
      },
      {
        heading: "3. PF (UAN) & ESIC Details for On-Roll Plant & Logistics Jobs",
        paragraphs: [
          "If you have worked previously in an organized factory, security agency, or warehouse, you likely already have a 12-digit Universal Account Number (UAN) for Provident Fund and an ESIC IP number. Sharing your existing UAN prevents duplicate PF accounts and keeps your retirement savings and medical insurance continuous."
        ],
        bullets: [
          "Existing 12-digit UAN number (if previously employed)",
          "ESIC Card / IP number (for medical coverage for you and your family)",
          "Ensure your name and date of birth match across Aadhaar, PAN, and Bank Passbook to avoid PF KYC rejection"
        ]
      },
      {
        heading: "4. Role-Specific Certificates (Driving, ITI, Diploma & Helper Roles)",
        paragraphs: [
          "For helper, loader, housekeeping, and basic packing roles, formal mark sheets are rarely mandatory, though a 8th/10th pass certificate helps for on-roll promotions. However, technical and driving roles require role-specific proof:"
        ],
        bullets: [
          "Drivers & Bike Riders: Valid Driving License (LMV / Transport / 2-Wheeler), Vehicle RC, Insurance & PUC (if using own bike)",
          "ITI / Machine / CNC Operators: 10th Marksheet + ITI / Diploma Certificate",
          "Security Guards: 10th Pass Certificate + Police Verification (if requested after selection)"
        ]
      }
    ]
  },
  {
    slug: "warehouse-picker-packer-job-guide",
    title: "Warehouse Picker & Packer Job Guide: Shifts, Duties & Growth Path",
    shortTitle: "Warehouse Picker & Packer Job Guide",
    category: "Career Guides",
    readTime: "6 min read",
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-07",
    description:
      "Day-to-day responsibilities, day vs. night shift expectations, safety gear, and career growth paths in Indian e-commerce and logistics hubs.",
    intro:
      "India's e-commerce, quick-commerce, and cold-chain warehousing sector has become one of the largest employers for freshers, 10th/12th pass youth, and experienced helpers. Understanding how a modern warehouse operates helps you clear gate interviews faster and move into higher-paying supervisor or team leader roles.",
    sections: [
      {
        heading: "1. What Does a Warehouse Picker or Packer Actually Do?",
        paragraphs: [
          "Inside a fulfillment center or dark store, work is divided into clear stations so orders move accurately from shelves to delivery vans:",
          "Inward / Put-away staff unload incoming stock, check item counts, and place goods onto numbered racks. Pickers use a handheld barcode scanner (HHT) or mobile app to walk the aisles, scan items for customer orders, and place them into crates. Packers inspect items for damage, pack them into boxes or tamper-proof bags, print shipping labels, and hand them to dispatch loaders."
        ]
      },
      {
        heading: "2. Day Shift vs. Night Shift Expectations",
        paragraphs: [
          "Most large warehouses run 2 or 3 rotational shifts (8 to 9 hours including a 30–45 minute meal break). Day shifts typically run 8:00 AM–5:00 PM or 9:00 AM–6:00 PM, while night shifts run 9:00 PM–6:00 AM or 10:00 PM–7:00 AM.",
          "Night shifts focus heavily on line-haul unloading, sorting by pin code, and staging parcels for morning delivery riders. Because fewer workers prefer night hours, companies normally pay an extra ₹100–₹150 night allowance per shift plus free tea/snacks."
        ]
      },
      {
        heading: "3. Physical Readiness & Workplace Safety",
        paragraphs: [
          "Warehouse jobs involve standing, walking 8–12 km per shift, and lifting cartons weighing 5 to 20 kg. Wearing comfortable closed shoes (or company-issued safety shoes with steel toes) prevents foot strain and injuries."
        ],
        bullets: [
          "Always bend your knees—not your back—when lifting heavy cartons",
          "Use pallet jacks or trolleys for bulk loads instead of carrying excessive weight manually",
          "Wear safety gloves and high-visibility vests near forklift and loading bay zones",
          "Stay hydrated, especially in non-air-conditioned tin-shed godowns during summer"
        ]
      },
      {
        heading: "4. Growth Path: From Helper to Team Leader",
        paragraphs: [
          "Unlike dead-end informal labor, organized warehouses promote reliable workers quickly. Workers who maintain 95%+ attendance, low scan-error rates, and good teamwork often move from Picker/Packer (₹15,000–₹19,000) to Quality Check / Data Entry / Inventory Auditor (₹20,000–₹25,000), and within 12–18 months to Floor Supervisor or Shift Lead (₹26,000–₹35,000+)."
        ]
      }
    ]
  },
  {
    slug: "delivery-rider-earnings-and-safety-tips",
    title: "Delivery Rider Earnings, Fuel Math & Road Safety Essentials",
    shortTitle: "Delivery Rider Earnings & Safety Tips",
    category: "Delivery & Gig Work",
    readTime: "5 min read",
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-07",
    description:
      "How local parcel and grocery delivery payouts work in India, managing petrol vs. EV costs, and essential road safety habits for full-time and part-time riders.",
    intro:
      "Delivery jobs offer unmatched flexibility—you can start within 24–48 hours with a two-wheeler and smartphone, choose part-time or full-time hours, and receive weekly or instant payouts. To maximize your actual take-home income, however, you need to understand fuel math, peak-hour strategy, and road safety.",
    sections: [
      {
        heading: "1. How Delivery Payouts Are Calculated",
        paragraphs: [
          "Most hyperlocal platforms and local shop fleets pay a combination of base pay per order (typically ₹20 to ₹45 depending on distance and weight), rain or peak-hour surge bonuses (especially 12:30–2:30 PM and 7:30–10:30 PM), and weekly milestone incentives for completing a set number of deliveries.",
          "Fixed-salary delivery roles with pharmacies, bakeries, water/gas agencies, and local retail stores typically pay ₹14,000 to ₹20,000/month fixed plus a daily petrol allowance of ₹100–₹200, offering predictable income without algorithm stress."
        ]
      },
      {
        heading: "2. Calculating Your Real Net Profit (Petrol vs. EV)",
        paragraphs: [
          "If a petrol bike gives 50 km/litre and petrol costs ~₹105/litre, every kilometer costs roughly ₹2.10 in fuel plus ₹0.60–₹0.80 in engine oil, tyres, and brake maintenance (~₹2.80/km total). Riding 80 km a day costs around ₹225/day (₹5,800–₹6,500/month).",
          "Comparing petrol costs against electric scooter rentals or fixed-route parcel delivery helps you choose the most profitable option in your city. Always track daily kilometers and gross payout together."
        ]
      },
      {
        heading: "3. Non-Negotiable Road Safety Rules",
        paragraphs: [
          "Rushing to hit an incentive target is never worth an accident or medical bill that keeps you off work for weeks. Protect yourself on every trip:"
        ],
        bullets: [
          "Wear an ISI-certified full-face helmet with the strap buckled on every single trip",
          "Use a sturdy handlebar phone mount and glance at maps only at stops—never type while riding",
          "Keep reflective tape or a high-visibility jacket for night and monsoon shifts",
          "Carry a raincoat, waterproof phone pouch, and portable power bank during rainy months"
        ]
      }
    ]
  },
  {
    slug: "how-small-businesses-can-hire-local-staff-fast",
    title: "How Small Businesses in India Can Hire Reliable Local Staff Fast",
    shortTitle: "How Small Businesses Can Hire Local Staff Fast",
    category: "For Employers",
    readTime: "6 min read",
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-07",
    description:
      "Practical hiring checklist for Indian shop owners, clinics, restaurants, and warehouses: setting clear shift hours, fair local wages, and smooth onboarding.",
    intro:
      "For kirana stores, medical clinics, restaurants, salons, and local godowns across India, finding dependable staff who live nearby and stay long-term is one of the biggest daily challenges. Writing a clear job post and running a respectful, structured 10-minute interview dramatically reduces dropouts and no-shows.",
    sections: [
      {
        heading: "1. Why Local Distance Matters More Than Anything Else",
        paragraphs: [
          "When a helper or receptionist has to commute 15 km across traffic for a ₹13,000/month job, they spend ₹2,500+ on bus/metro fares and over two hours daily in transit—making them far more likely to quit within 30 days.",
          "Prioritize candidates living within 3 to 7 km of your shop or warehouse. Mentioning nearby landmarks, bus stops, or metro stations in your job post immediately attracts workers who can reach on time every day."
        ]
      },
      {
        heading: "2. Write a Clear, Honest Job Description",
        paragraphs: [
          "Vague posts like 'Urgent staff needed, salary based on interview' cause mismatched expectations and wasted phone calls. High-converting local job listings always state four facts upfront:"
        ],
        bullets: [
          "Exact Salary Range: e.g., ₹14,000 – ₹16,000/month in-hand (plus lunch/tea or petrol allowance if offered)",
          "Exact Shift Hours & Weekly Off: e.g., 9:30 AM to 7:30 PM, 1 weekly off on Tuesday",
          "Specific Daily Duties: e.g., counter billing, stock arrangement, and local customer delivery within 2 km",
          "Minimum Requirement: e.g., 10th pass, basic smartphone use, or valid 2-wheeler license"
        ]
      },
      {
        heading: "3. Respectful 10-Minute Gate / Shop Interview",
        paragraphs: [
          "Most blue-collar workers do not carry printed resumes, and that is completely normal. Focus your 10-minute conversation on practical reliability: where they live, how they will commute, their previous work routine, and whether the shift timings fit their family schedule.",
          "Confirm the exact joining date, payment cycle (same-day, weekly, or monthly date), and verify their original Aadhaar/DL in person on Day 1."
        ]
      },
      {
        heading: "4. Retaining Good Staff Beyond the First 30 Days",
        paragraphs: [
          "On-time salary payment is the single biggest driver of staff retention. Paying reliably on the promised date, providing a clear 15-minute tea/lunch break, and treating helpers with dignity builds loyalty—and loyal staff naturally refer their reliable friends and neighbors when your business expands."
        ]
      }
    ]
  }
];

export function getGuideBySlug(slug: string): CareerGuide | undefined {
  return CAREER_GUIDES.find((g) => g.slug === slug);
}
