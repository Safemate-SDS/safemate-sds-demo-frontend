import { createContext, type ReactNode, useContext, useEffect, useState } from "react";

export type Language = "en" | "km";

const km: Record<string, string> = {
  Analyze: "វិភាគ",
  Message: "សារ",
  URL: "តំណភ្ជាប់",
  Link: "តំណភ្ជាប់",
  Screenshot: "រូបថតអេក្រង់",
  History: "ប្រវត្តិ",
  Community: "សហគមន៍",
  "Scam Guide": "ការណែនាំអំពីការបោកប្រាស់",
  Guide: "ការណែនាំ",
  "Check before you trust.": "ពិនិត្យមុនពេលទុកចិត្ត។",
  "Paste a message, link, or screenshot. SafeMate tells you if it’s a scam in seconds.":
    "បិទភ្ជាប់សារ តំណភ្ជាប់ ឬរូបថតអេក្រង់។ SafeMate នឹងប្រាប់អ្នកថាវាជាការបោកប្រាស់ឬអត់ក្នុងរយៈពេលប៉ុន្មានវិនាទី។",
  "AI-powered scam detection": "ការរកឃើញការបោកប្រាស់ដោយ AI",
  "Paste the suspicious message here...": "បិទភ្ជាប់សារដែលគួរឱ្យសង្ស័យនៅទីនេះ...",
  "Suspicious message": "សារដែលគួរឱ្យសង្ស័យ",
  "Try an example": "សាកល្បងឧទាហរណ៍",
  "Bank phishing": "ការបន្លំជាធនាគារ",
  "Phishing link": "តំណភ្ជាប់បន្លំ",
  "Fake prize": "រង្វាន់ក្លែងក្លាយ",
  "Job scam": "ការងារបោកប្រាស់",
  "Safe message": "សារមានសុវត្ថិភាព",
  Clear: "សម្អាត",
  "Drop a screenshot here, or": "ទម្លាក់រូបថតអេក្រង់នៅទីនេះ ឬ",
  browse: "ជ្រើសរើស",
  "Click or drop to replace": "ចុច ឬទម្លាក់ដើម្បីប្តូរ",
  "PNG, JPG or WEBP · up to 10 MB": "PNG, JPG ឬ WEBP · អតិបរមា 10 MB",
  "We extract the text from your image (OCR)": "យើងស្រង់អត្ថបទពីរូបភាពរបស់អ្នក (OCR)",
  "Khmer message analysis is in beta and may be less accurate than English.":
    "ការវិភាគសារជាភាសាខ្មែរនៅក្នុងដំណាក់កាលសាកល្បង ហើយអាចមានភាពត្រឹមត្រូវតិចជាងភាសាអង់គ្លេស។",
  "Finance scams": "ការបោកប្រាស់ហិរញ្ញវត្ថុ",
  "Spot fake bank alerts and payment requests.": "សម្គាល់ការជូនដំណឹងធនាគារ និងសំណើទូទាត់ក្លែងក្លាយ។",
  "Phishing links": "តំណភ្ជាប់បន្លំ",
  "Check suspicious URLs before you open them.": "ពិនិត្យតំណភ្ជាប់ដែលគួរឱ្យសង្ស័យមុនពេលបើក។",
  "Fake jobs & prizes": "ការងារ និងរង្វាន់ក្លែងក្លាយ",
  "Catch offers that sound too good to be true.": "រកឃើញការផ្តល់ជូនដែលល្អហួសការពិត។",
  "SafeMate gives guidance, not a guarantee. Never share OTPs or passwords.":
    "SafeMate ផ្តល់ការណែនាំ មិនមែនការធានាទេ។ កុំចែករំលែកលេខកូដ OTP ឬពាក្យសម្ងាត់ដាច់ខាត។",
  "Analyzing for scam signals": "កំពុងវិភាគសញ្ញានៃការបោកប្រាស់",
  "We’re checking the content across multiple detection layers.":
    "យើងកំពុងពិនិត្យខ្លឹមសារតាមរយៈប្រព័ន្ធរកឃើញជាច្រើនកម្រិត។",
  "Security scan in progress": "កំពុងស្កេនសុវត្ថិភាព",
  "Extracting text (OCR)": "កំពុងស្រង់អត្ថបទ (OCR)",
  "Checking scam patterns (rules)": "កំពុងពិនិត្យលំនាំបោកប្រាស់",
  "Running AI classifier": "កំពុងដំណើរការការវិភាគ AI",
  "Scanning link reputation": "កំពុងពិនិត្យភាពទុកចិត្តនៃតំណភ្ជាប់",
  Complete: "រួចរាល់",
  "Checking now…": "កំពុងពិនិត្យ…",
  Waiting: "កំពុងរង់ចាំ",
  Dangerous: "គ្រោះថ្នាក់",
  Suspicious: "គួរឱ្យសង្ស័យ",
  Safe: "សុវត្ថិភាព",
  "Likely a scam": "ទំនងជាការបោកប្រាស់",
  "Be careful": "សូមប្រយ័ត្ន",
  "Looks safe": "មើលទៅមានសុវត្ថិភាព",
  "Risk score": "ពិន្ទុហានិភ័យ",
  "Scam type ·": "ប្រភេទការបោកប្រាស់ ·",
  "This content shows multiple signs commonly associated with scams.":
    "ខ្លឹមសារនេះមានសញ្ញាជាច្រើនដែលជាទូទៅពាក់ព័ន្ធនឹងការបោកប្រាស់។",
  "Some patterns look unusual. Verify the sender before taking action.":
    "លំនាំមួយចំនួនមើលទៅមិនធម្មតា។ សូមផ្ទៀងផ្ទាត់អ្នកផ្ញើមុនពេលធ្វើសកម្មភាព។",
  "We found no strong scam signals, but it’s still smart to stay alert.":
    "យើងមិនបានរកឃើញសញ្ញាបោកប្រាស់ខ្លាំងទេ ប៉ុន្តែអ្នកគួរតែប្រុងប្រយ័ត្នជានិច្ច។",
  "What we found": "អ្វីដែលយើងបានរកឃើញ",
  "Why we flagged it": "ហេតុអ្វីបានជាយើងសង្ស័យ",
  "Original message": "សារដើម",
  "Analyzed URL": "តំណភ្ជាប់ដែលបានវិភាគ",
  "How we decided": "របៀបដែលយើងសម្រេច",
  "SafeMate combines pattern matching, language analysis, and link signals.":
    "SafeMate រួមបញ្ចូលការផ្គូផ្គងលំនាំ ការវិភាគភាសា និងសញ្ញាតំណភ្ជាប់។",
  "Rule-based checks": "ការពិនិត្យតាមក្បួន",
  "AI classifier (SCAMBERT)": "ការវិភាគដោយ AI (SCAMBERT)",
  "Link reputation": "ភាពទុកចិត្តនៃតំណភ្ជាប់",
  "What you should do": "អ្វីដែលអ្នកគួរធ្វើ",
  "Do not click the link": "កុំចុចតំណភ្ជាប់",
  "Do not share your OTP or password": "កុំចែករំលែកលេខកូដ OTP ឬពាក្យសម្ងាត់",
  "Contact your bank through its official app": "ទាក់ទងធនាគាររបស់អ្នកតាមកម្មវិធីផ្លូវការ",
  "Block and report the sender": "ទប់ស្កាត់ និងរាយការណ៍អ្នកផ្ញើ",
  "Do not pay any upfront fee": "កុំបង់ប្រាក់ជាមុន",
  "Verify the sender independently": "ផ្ទៀងផ្ទាត់អ្នកផ្ញើដោយខ្លួនឯង",
  "Search for the offer on the official website": "ស្វែងរកការផ្តល់ជូននៅលើគេហទំព័រផ្លូវការ",
  "Stop responding if asked for personal details": "ឈប់ឆ្លើយតប ប្រសិនបើគេស្នើសុំព័ត៌មានផ្ទាល់ខ្លួន",
  "Confirm the sender if anything feels unusual": "បញ្ជាក់អ្នកផ្ញើ ប្រសិនបើមានអ្វីមិនធម្មតា",
  "Keep personal details private": "រក្សាព័ត៌មានផ្ទាល់ខ្លួនជាសម្ងាត់",
  "Stay alert for follow-up requests": "ប្រុងប្រយ័ត្នចំពោះសំណើបន្ទាប់",
  "Analyze another": "វិភាគសារផ្សេងទៀត",
  "Copy report": "ចម្លងរបាយការណ៍",
  "Report as scam": "រាយការណ៍ថាជាការបោកប្រាស់",
  "Save to history": "រក្សាទុកក្នុងប្រវត្តិ",
  "This is an automated assessment and may not be 100% accurate.":
    "នេះជាការវាយតម្លៃស្វ័យប្រវត្តិ ហើយអាចមិនត្រឹមត្រូវ 100% ទេ។",
  "Creates urgency": "បង្កើតភាពបន្ទាន់",
  "A short deadline pressures you to act before thinking.": "ពេលវេលាខ្លីបង្ខំឱ្យអ្នកធ្វើសកម្មភាពមុនពេលគិត។",
  "Impersonates a trusted organization": "ក្លែងបន្លំជាស្ថាប័នដែលគួរឱ្យទុកចិត្ត",
  "The sender claims to represent a bank or service.": "អ្នកផ្ញើអះអាងថាតំណាងឱ្យធនាគារ ឬសេវាកម្ម។",
  "Suspicious link domain": "ដែនតំណភ្ជាប់គួរឱ្យសង្ស័យ",
  "The link does not use an official organization domain.": "តំណភ្ជាប់នេះមិនប្រើដែនផ្លូវការរបស់ស្ថាប័នទេ។",
  "Requests sensitive action": "ស្នើឱ្យធ្វើសកម្មភាពរសើប",
  "It asks you to verify credentials or account details.": "វាស្នើឱ្យអ្នកផ្ទៀងផ្ទាត់ព័ត៌មានគណនី។",
  "Too good to be true": "ល្អហួសការពិត",
  "Unexpected rewards are a common way to gain attention.":
    "រង្វាន់ដែលមិនបានរំពឹងទុក តែងតែត្រូវបានប្រើដើម្បីទាក់ទាញចំណាប់អារម្មណ៍។",
  "Promotional pressure": "ការបង្ខំតាមរយៈការផ្តល់ជូន",
  "The offer encourages a quick response.": "ការផ្តល់ជូនជំរុញឱ្យឆ្លើយតបឆាប់ៗ។",
  "Unverified sender": "អ្នកផ្ញើមិនបានផ្ទៀងផ្ទាត់",
  "There is no clear way to confirm who sent this.": "មិនមានវិធីច្បាស់លាស់ដើម្បីបញ្ជាក់អ្នកផ្ញើទេ។",
  "No pressure tactics found": "មិនរកឃើញការបង្ខំ",
  "The message does not create artificial urgency.": "សារនេះមិនបង្កើតភាពបន្ទាន់ក្លែងក្លាយទេ។",
  "No suspicious requests": "មិនមានសំណើគួរឱ្យសង្ស័យ",
  "It does not ask for passwords, payments, or account details.":
    "វាមិនស្នើសុំពាក្យសម្ងាត់ ការទូទាត់ ឬព័ត៌មានគណនីទេ។",
  "Check history": "ប្រវត្តិនៃការពិនិត្យ",
  "Your activity": "សកម្មភាពរបស់អ្នក",
  "Review your previous SafeMate assessments.": "ពិនិត្យមើលការវាយតម្លៃ SafeMate ពីមុនរបស់អ្នក។",
  "Search checks...": "ស្វែងរកការពិនិត្យ...",
  All: "ទាំងអស់",
  "No checks yet": "មិនទាន់មានការពិនិត្យ",
  "Try another filter or analyze something new.": "សាកល្បងតម្រងផ្សេង ឬវិភាគសារថ្មី។",
  "Start an analysis": "ចាប់ផ្តើមវិភាគ",
  "Know the signs": "ស្គាល់សញ្ញា",
  "Learn the patterns scammers use and how to respond safely.":
    "ស្វែងយល់ពីលំនាំដែលអ្នកបោកប្រាស់ប្រើ និងរបៀបឆ្លើយតបដោយសុវត្ថិភាព។",
  "Your best defense is a pause.": "ការឈប់គិតមួយភ្លែត គឺជាការការពារដ៏ល្អបំផុត។",
  "Scammers manufacture urgency. Stop, verify the sender independently, and never share a password or OTP.":
    "អ្នកបោកប្រាស់បង្កើតភាពបន្ទាន់។ សូមឈប់ ផ្ទៀងផ្ទាត់អ្នកផ្ញើដោយខ្លួនឯង ហើយកុំចែករំលែកពាក្យសម្ងាត់ ឬ OTP។",
  "Warning signs": "សញ្ញាព្រមាន",
  "Fake bank SMS": "សារ SMS ធនាគារក្លែងក្លាយ",
  "OTP theft": "ការលួចលេខកូដ OTP",
  "Investment scams": "ការបោកប្រាស់វិនិយោគ",
  "Fake job offers": "ការងារក្លែងក្លាយ",
  "Lottery & prize scams": "ការបោកប្រាស់ឆ្នោត និងរង្វាន់",
  "Romance scams": "ការបោកប្រាស់ស្នេហា",
  "Messages impersonating banks to steal login details.": "សារដែលក្លែងបន្លំជាធនាគារ ដើម្បីលួចព័ត៌មានចូលគណនី។",
  "Attempts to trick you into sharing one-time passwords.": "ការប៉ុនប៉ងបញ្ឆោតឱ្យអ្នកចែករំលែកលេខកូដប្រើបានម្តង។",
  "High-return opportunities with little or no risk.": "ឱកាសទទួលបានប្រាក់ចំណេញខ្ពស់ ដោយអះអាងថាគ្មានហានិភ័យ។",
  "Attractive roles designed to collect money or data.":
    "ការងារដែលទាក់ទាញ ដើម្បីប្រមូលប្រាក់ ឬព័ត៌មានរបស់អ្នក។",
  "Unexpected wins that require a fee to claim.": "រង្វាន់ដែលមិនបានរំពឹងទុក ហើយតម្រូវឱ្យបង់ថ្លៃដើម្បីទទួល។",
  "False relationships built to exploit trust and money.":
    "ទំនាក់ទំនងក្លែងក្លាយដែលបង្កើតឡើង ដើម្បីកេងប្រវ័ញ្ចទំនុកចិត្ត និងប្រាក់។",
  "Urgent account warnings": "ការព្រមានគណនីបន្ទាន់",
  "Links to unfamiliar domains": "តំណភ្ជាប់ទៅដែនដែលមិនស្គាល់",
  "Requests to verify credentials": "សំណើឱ្យផ្ទៀងផ្ទាត់ព័ត៌មានគណនី",
  "Caller asks for an OTP": "អ្នកហៅទូរសព្ទស្នើសុំ OTP",
  "Claims to reverse a transaction": "អះអាងថាអាចបង្វិលប្រតិបត្តិការវិញ",
  "Pressure to act immediately": "បង្ខំឱ្យធ្វើសកម្មភាពភ្លាមៗ",
  "Guaranteed profits": "ធានាប្រាក់ចំណេញ",
  "Crypto payment requests": "សំណើទូទាត់ជារូបិយបណ្ណឌីជីថល",
  "Unlicensed advisors": "អ្នកប្រឹក្សាគ្មានអាជ្ញាបណ្ណ",
  "Upfront training fees": "ថ្លៃបណ្តុះបណ្តាលជាមុន",
  "Interview only via chat": "សម្ភាសតាមសារតែប៉ុណ្ណោះ",
  "Unrealistic pay": "ប្រាក់ខែមិនសមហេតុផល",
  "You never entered": "អ្នកមិនដែលបានចូលរួម",
  "Taxes paid by gift card": "បង់ពន្ធដោយប័ណ្ណអំណោយ",
  "Limited claim window": "ពេលវេលាទទួលរង្វាន់មានកំណត់",
  "Avoids video calls": "ជៀសវាងការហៅជាវីដេអូ",
  "Sudden emergency": "មានអាសន្នភ្លាមៗ",
  "Requests wire transfers": "ស្នើឱ្យផ្ទេរប្រាក់",
  "Community Reports": "របាយការណ៍សហគមន៍",
  "Safer together": "មានសុវត្ថិភាពជាមួយគ្នា",
  "Scams reported by people like you. Help others stay safe.":
    "ការបោកប្រាស់ដែលរាយការណ៍ដោយមនុស្សដូចអ្នក។ ជួយអ្នកដទៃឱ្យមានសុវត្ថិភាព។",
  "Report a scam": "រាយការណ៍ការបោកប្រាស់",
  "Trending this week": "កំពុងពេញនិយមសប្តាហ៍នេះ",
  "Based on community reports": "ផ្អែកលើរបាយការណ៍សហគមន៍",
  "Job scams": "ការងារបោកប្រាស់",
  "Fake prizes": "រង្វាន់ក្លែងក្លាយ",
  Investment: "ការវិនិយោគ",
  Romance: "ស្នេហា",
  Other: "ផ្សេងៗ",
  "Verified only": "តែរបាយការណ៍ដែលបានផ្ទៀងផ្ទាត់",
  Newest: "ថ្មីបំផុត",
  "Most reported": "រាយការណ៍ច្រើនបំផុត",
  "Most helpful": "មានប្រយោជន៍បំផុត",
  "Search reports...": "ស្វែងរករបាយការណ៍...",
  Verified: "បានផ្ទៀងផ្ទាត់",
  "Under review": "កំពុងពិនិត្យ",
  Rejected: "បានបដិសេធ",
  "I got this too": "ខ្ញុំក៏ទទួលបានដែរ",
  Helpful: "មានប្រយោជន៍",
  Comment: "មតិយោបល់",
  "Copy text": "ចម្លងអត្ថបទ",
  "Report this post": "រាយការណ៍ការបង្ហោះនេះ",
  "people got this too": "នាក់ក៏ទទួលបានដែរ",
  comments: "មតិយោបល់",
  "reports this week": "របាយការណ៍សប្តាហ៍នេះ",
  by: "ដោយ",
  "More actions": "សកម្មភាពបន្ថែម",
  "Community stats": "ស្ថិតិសហគមន៍",
  "Reports today": "របាយការណ៍ថ្ងៃនេះ",
  "Verified this month": "បានផ្ទៀងផ្ទាត់ខែនេះ",
  "Top contributors": "អ្នករួមចំណែកឆ្នើម",
  "Protect your privacy": "ការពារឯកជនភាពរបស់អ្នក",
  "Never share OTPs or passwords, even with people who say they’re from SafeMate.":
    "កុំចែករំលែកលេខកូដ OTP ឬពាក្យសម្ងាត់ ទោះបីជាអ្នកណាម្នាក់និយាយថាមកពី SafeMate ក៏ដោយ។",
  "No reports found": "រកមិនឃើញរបាយការណ៍",
  "Try changing your search or filters.": "សាកល្បងប្តូរការស្វែងរក ឬតម្រង។",
  "Clear filters": "សម្អាតតម្រង",
  Report: "រាយការណ៍",
  "Community report": "របាយការណ៍សហគមន៍",
  "Your report can help someone recognize the same scam.":
    "របាយការណ៍របស់អ្នកអាចជួយអ្នកដទៃឱ្យស្គាល់ការបោកប្រាស់ដូចគ្នា។",
  "What happened": "តើមានអ្វីកើតឡើង",
  "What happened?": "តើមានអ្វីកើតឡើង?",
  Details: "ព័ត៌មានលម្អិត",
  "Review & submit": "ពិនិត្យ និងដាក់ស្នើ",
  "Share the basic details. Don’t include passwords or OTPs.":
    "ចែករំលែកព័ត៌មានមូលដ្ឋាន។ កុំបញ្ចូលពាក្យសម្ងាត់ ឬ OTP។",
  "Scam type": "ប្រភេទការបោកប្រាស់",
  Channel: "បណ្តាញ",
  "Date received": "កាលបរិច្ឆេទទទួលបាន",
  Optional: "មិនចាំបាច់",
  "Message or URL": "សារ ឬតំណភ្ជាប់",
  "Paste the scam message or suspicious URL...": "បិទភ្ជាប់សារបោកប្រាស់ ឬតំណភ្ជាប់ដែលគួរឱ្យសង្ស័យ...",
  Screenshots: "រូបថតអេក្រង់",
  "Upload screenshots": "បង្ហោះរូបថតអេក្រង់",
  "Up to 3 images": "អតិបរមា 3 រូប",
  Continue: "បន្ត",
  Back: "ត្រឡប់",
  "Add helpful details": "បន្ថែមព័ត៌មានដែលមានប្រយោជន៍",
  "These details help moderators understand the report.": "ព័ត៌មានទាំងនេះជួយអ្នកត្រួតពិនិត្យឱ្យយល់អំពីរបាយការណ៍។",
  "Did you lose money?": "តើអ្នកបានបាត់បង់ប្រាក់ទេ?",
  No: "ទេ",
  Yes: "បាទ/ចាស",
  "Approximate amount": "ចំនួនទឹកប្រាក់ប្រហែល",
  "Select a range": "ជ្រើសរើសចន្លោះ",
  "Under $25": "ក្រោម $25 (៛100,000)",
  "$25–$100": "$25–$100 (៛100,000–៛400,000)",
  "$100–$500": "$100–$500 (៛400,000–៛2,000,000)",
  "Over $500": "លើស $500 (៛2,000,000)",
  "Act quickly to protect your funds": "ធ្វើសកម្មភាពឆាប់រហ័សដើម្បីការពារប្រាក់របស់អ្នក",
  "If you lost money, contact your bank and local police immediately.":
    "ប្រសិនបើអ្នកបានបាត់បង់ប្រាក់ សូមទាក់ទងធនាគារ និងប៉ូលិសក្នុងតំបន់ភ្លាមៗ។",
  "Get help": "ទទួលជំនួយ",
  "Scammer’s phone number / account / URL": "លេខទូរសព្ទ គណនី ឬតំណភ្ជាប់របស់អ្នកបោកប្រាស់",
  "Visible to others only after review.": "អ្នកដទៃអាចមើលឃើញ បន្ទាប់ពីបានពិនិត្យប៉ុណ្ណោះ។",
  "What did they ask you to do?": "តើពួកគេបានស្នើឱ្យអ្នកធ្វើអ្វី?",
  "Describe the request, payment method, or pressure they used...":
    "ពិពណ៌នាអំពីសំណើ វិធីទូទាត់ ឬការបង្ខំដែលពួកគេបានប្រើ...",
  "Review your report": "ពិនិត្យរបាយការណ៍របស់អ្នក",
  "This is how it will appear after moderator approval.":
    "នេះជារបៀបដែលវានឹងបង្ហាញ បន្ទាប់ពីអ្នកត្រួតពិនិត្យអនុម័ត។",
  "Privacy check complete": "ការពិនិត្យឯកជនភាពបានបញ្ចប់",
  "We detected a phone number and a name. They’ll be masked before publishing.":
    "យើងបានរកឃើញលេខទូរសព្ទ និងឈ្មោះមួយ។ ព័ត៌មានទាំងនេះនឹងត្រូវលាក់មុនពេលផ្សព្វផ្សាយ។",
  "Review masks": "ពិនិត្យព័ត៌មានដែលលាក់",
  "Post anonymously": "បង្ហោះដោយអនាមិក",
  "I confirm this is a real report and contains no false accusations.":
    "ខ្ញុំបញ្ជាក់ថានេះជារបាយការណ៍ពិត និងមិនមានការចោទប្រកាន់មិនពិតទេ។",
  "Submit report": "ដាក់ស្នើរបាយការណ៍",
  "Report received": "បានទទួលរបាយការណ៍",
  "Thanks! Your report is under review": "អរគុណ! របាយការណ៍របស់អ្នកកំពុងត្រូវបានពិនិត្យ",
  "Our moderators will review the details and publish it if it meets the community guidelines.":
    "អ្នកត្រួតពិនិត្យរបស់យើងនឹងពិនិត្យព័ត៌មាន និងផ្សព្វផ្សាយ ប្រសិនបើវាស្របតាមគោលការណ៍សហគមន៍។",
  Submitted: "បានដាក់ស្នើ",
  Published: "បានផ្សព្វផ្សាយ",
  "View in feed": "មើលក្នុងព័ត៌មានសហគមន៍",
  "Analyze another message": "វិភាគសារផ្សេងទៀត",
  "SafeMate analysis": "ការវិភាគរបស់ SafeMate",
  "Automated signal assessment": "ការវាយតម្លៃសញ្ញាស្វ័យប្រវត្តិ",
  "Risk score out of 100": "ពិន្ទុហានិភ័យក្នុងចំណោម 100",
  "Automated assessments may not be 100% accurate.": "ការវាយតម្លៃស្វ័យប្រវត្តិអាចមិនត្រឹមត្រូវ 100% ទេ។",
  "Similar reports": "របាយការណ៍ស្រដៀងគ្នា",
  "View all": "មើលទាំងអស់",
  "Community discussion": "ការពិភាក្សាក្នុងសហគមន៍",
  "Add a helpful comment...": "បន្ថែមមតិយោបល់ដែលមានប្រយោជន៍...",
  Moderator: "អ្នកត្រួតពិនិត្យ",
  Reply: "ឆ្លើយតប",
  Share: "ចែករំលែក",
  "My Reports": "របាយការណ៍របស់ខ្ញុំ",
  "Your contributions": "ការរួមចំណែករបស់អ្នក",
  "Track reviews and see how your reports help the community.":
    "តាមដានការពិនិត្យ និងមើលថារបាយការណ៍របស់អ្នកជួយសហគមន៍យ៉ាងដូចម្តេច។",
  "New report": "របាយការណ៍ថ្មី",
  "People helped": "មនុស្សដែលបានជួយ",
  "Reports published": "របាយការណ៍ដែលបានផ្សព្វផ្សាយ",
  "Edit and resubmit": "កែសម្រួល និងដាក់ស្នើឡើងវិញ",
  "Not enough information": "ព័ត៌មានមិនគ្រប់គ្រាន់",
  "Review queue": "បញ្ជីរង់ចាំពិនិត្យ",
  "Moderator demo": "ទម្រង់សាកល្បងអ្នកត្រួតពិនិត្យ",
  "Review community submissions before they are published.": "ពិនិត្យរបាយការណ៍សហគមន៍ មុនពេលផ្សព្វផ្សាយ។",
  pending: "កំពុងរង់ចាំ",
  Preview: "មើលជាមុន",
  "AI risk": "ហានិភ័យ AI",
  Reports: "របាយការណ៍",
  Actions: "សកម្មភាព",
  Approve: "អនុម័ត",
  Reject: "បដិសេធ",
  Duplicate: "ស្ទួន",
  Merge: "បញ្ចូលគ្នា",
  "Cannot verify claim": "មិនអាចផ្ទៀងផ្ទាត់បាន",
  "Contains personal data": "មានព័ត៌មានផ្ទាល់ខ្លួន",
  "Queue cleared": "បានបញ្ចប់បញ្ជីពិនិត្យ",
  "There are no reports waiting for review.": "មិនមានរបាយការណ៍រង់ចាំការពិនិត្យទេ។",
  Settings: "ការកំណត់",
  "Light mode": "របៀបភ្លឺ",
  "Dark mode": "របៀបងងឹត",
  "Switch to light mode": "ប្តូរទៅរបៀបភ្លឺ",
  "Switch to dark mode": "ប្តូរទៅរបៀបងងឹត",
  "Quick actions": "សកម្មភាពរហ័ស",
  "Paste & analyze": "បិទភ្ជាប់ និងវិភាគ",
  "Use copied text": "ប្រើអត្ថបទដែលបានចម្លង",
  "Check a message": "ពិនិត្យសារ",
  "Check another message": "ពិនិត្យសារផ្សេងទៀត",
  "Paste text to analyze": "បិទភ្ជាប់អត្ថបទដើម្បីវិភាគ",
  "Check a link": "ពិនិត្យតំណភ្ជាប់",
  "Scan a URL": "ស្កេនតំណភ្ជាប់",
  "Upload screenshot": "ផ្ទុកឡើងរូបថតអេក្រង់",
  "Read text from an image": "អានអត្ថបទពីរូបភាព",
  "Warn the community": "ជូនដំណឹងដល់សហគមន៍",
  "Start here": "ចាប់ផ្តើមនៅទីនេះ",
  "Pasted from clipboard": "បានបិទភ្ជាប់ពី clipboard",
  "Close quick actions": "បិទសកម្មភាពរហ័ស",
  "Analyzing...": "កំពុងវិភាគ...",
  Result: "លទ្ធផល",
  "Stop analyzing?": "បញ្ឈប់ការវិភាគឬ?",
  "Keep analyzing in background": "បន្តវិភាគនៅផ្ទៃខាងក្រោយ",
  Stop: "បញ្ឈប់",
  "Analysis ready": "ការវិភាគរួចរាល់",
  "View result": "មើលលទ្ធផល",
  "View in History": "មើលក្នុងប្រវត្តិ",
  "Something went wrong": "មានបញ្ហាកើតឡើង",
  "Try again": "ព្យាយាមម្តងទៀត",
  Close: "បិទ",
  View: "មើល",
  "Checking scam patterns": "កំពុងពិនិត្យលំនាំបោកប្រាស់",
  "Your check can continue while you use the rest of SafeMate.":
    "ការពិនិត្យរបស់អ្នកអាចបន្ត ខណៈពេលអ្នកប្រើផ្នែកផ្សេងទៀតនៃ SafeMate។",
  "We couldn’t complete this check. Your content has not been saved.":
    "យើងមិនអាចបញ្ចប់ការពិនិត្យនេះបានទេ។ ខ្លឹមសាររបស់អ្នកមិនត្រូវបានរក្សាទុកទេ។",
  "Choose what you want SafeMate to check.": "ជ្រើសរើសអ្វីដែលអ្នកចង់ឱ្យ SafeMate ពិនិត្យ។",
  "Screenshot being analyzed": "រូបថតអេក្រង់ដែលកំពុងវិភាគ",
  Language: "ភាសា",
  "Back to analyzer": "ត្រឡប់ទៅការវិភាគ",
  "← Back to analyzer": "← ត្រឡប់ទៅការវិភាគ",
  "Back to community": "ត្រឡប់ទៅសហគមន៍",
  Website: "គេហទំព័រ",
  "Phone call": "ការហៅទូរសព្ទ",
  Email: "អ៊ីមែល",
  Today: "ថ្ងៃនេះ",
  Yesterday: "ម្សិលមិញ",
  "Just now": "ទើបតែឥឡូវ",
  "just now": "ទើបតែឥឡូវ",
  "None detected": "មិនបានរកឃើញ",
  Urgency: "ភាពបន្ទាន់",
  "Fake link": "តំណភ្ជាប់ក្លែងក្លាយ",
  Impersonation: "ការក្លែងបន្លំ",
  "Unexpected prize": "រង្វាន់មិនបានរំពឹងទុក",
  "Payment request": "សំណើទូទាត់ប្រាក់",
  "High earnings": "ប្រាក់ចំណូលខ្ពស់",
  "Moves to Telegram": "ប្តូរទៅ Telegram",
  "No interview": "គ្មានការសម្ភាស",
  "Guaranteed profit": "ធានាប្រាក់ចំណេញ",
  "Unrealistic return": "ប្រាក់ចំណេញមិនសមហេតុផល",
  "OTP request": "សំណើលេខកូដ OTP",
  "Emergency story": "រឿងអាសន្ន",
  "Money request": "សំណើប្រាក់",
  "Authority impersonation": "ក្លែងបន្លំជាអាជ្ញាធរ",
  Threat: "ការគំរាមកំហែង",
  "Unexpected reward": "រង្វាន់មិនបានរំពឹងទុក",
  "Fee request": "សំណើថ្លៃសេវា",
  "Upfront fee": "ថ្លៃសេវាជាមុន",
  "Crypto payment": "ការទូទាត់ជារូបិយបណ្ណឌីជីថល",
  "Artificial scarcity": "ការបង្កើតភាពកម្រក្លែងក្លាយ",
  "Removed from your reports": "បានដកចេញពីរបាយការណ៍របស់អ្នក",
  "Thanks for confirming this report": "អរគុណសម្រាប់ការបញ្ជាក់របាយការណ៍នេះ",
  "Helpful vote removed": "បានដកការវាយតម្លៃមានប្រយោជន៍",
  "Marked as helpful": "បានសម្គាល់ថាមានប្រយោជន៍",
  "Report text copied": "បានចម្លងអត្ថបទរបាយការណ៍",
  "Post reported for moderator review": "បានរាយការណ៍ការបង្ហោះទៅអ្នកត្រួតពិនិត្យ",
  "Bookmark removed": "បានដកការរក្សាទុក",
  "Report bookmarked": "បានរក្សាទុករបាយការណ៍",
  "Report submitted": "បានដាក់ស្នើរបាយការណ៍",
  "Comment posted": "បានបង្ហោះមតិយោបល់",
  "Share link copied": "បានចម្លងតំណចែករំលែក",
  "Report approved and published": "របាយការណ៍ត្រូវបានអនុម័ត និងផ្សព្វផ្សាយ",
  "Report rejected": "របាយការណ៍ត្រូវបានបដិសេធ",
  "Marked as duplicate": "បានសម្គាល់ថាស្ទួន",
  "Report merged": "បានបញ្ចូលរបាយការណ៍",
  "Report copied": "បានចម្លងរបាយការណ៍",
  "Saved to history": "បានរក្សាទុកក្នុងប្រវត្តិ",
  checks: "ការពិនិត្យ",
  signals: "សញ្ញា",
  "We verified that this domain is not affiliated with ABA Bank. Do not open the link or enter any account information.":
    "យើងបានផ្ទៀងផ្ទាត់ថាដែននេះមិនពាក់ព័ន្ធនឹងធនាគារ ABA ទេ។ កុំបើកតំណភ្ជាប់ ឬបញ្ចូលព័ត៌មានគណនី។",
  "My family received the same SMS this morning. The wording was exactly the same.":
    "គ្រួសាររបស់ខ្ញុំបានទទួល SMS ដូចគ្នានៅព្រឹកនេះ។ ពាក្យពេចន៍គឺដូចគ្នាទាំងស្រុង។",
  "I reported the sender to my mobile provider and blocked the number.":
    "ខ្ញុំបានរាយការណ៍អ្នកផ្ញើទៅក្រុមហ៊ុនទូរសព្ទ និងបានទប់ស្កាត់លេខនោះ។",
};

function dynamicTranslation(value: string): string {
  let match: RegExpMatchArray | null;
  const months: Record<string, string> = {
    Jan: "មករា",
    Feb: "កុម្ភៈ",
    Mar: "មីនា",
    Apr: "មេសា",
    May: "ឧសភា",
    Jun: "មិថុនា",
    Jul: "កក្កដា",
    Aug: "សីហា",
    Sep: "កញ្ញា",
    Oct: "តុលា",
    Nov: "វិច្ឆិកា",
    Dec: "ធ្នូ",
  };
  if ((match = value.match(/^Today, (.+)$/))) return `ថ្ងៃនេះ ${match[1]}`;
  if ((match = value.match(/^Yesterday, (.+)$/))) return `ម្សិលមិញ ${match[1]}`;
  if ((match = value.match(/^([A-Z][a-z]{2}) (\d+),? ?(\d{4})?(.*)$/)) && months[match[1]]) {
    return `${match[2]} ${months[match[1]]}${match[3] ? ` ${match[3]}` : ""}${match[4]}`;
  }
  if ((match = value.match(/^(\d+)h ago$/))) return `${match[1]} ម៉ោងមុន`;
  if ((match = value.match(/^(\d+)m ago$/))) return `${match[1]} នាទីមុន`;
  if ((match = value.match(/^(\d+)d ago$/))) return `${match[1]} ថ្ងៃមុន`;
  if ((match = value.match(/^(\d+) reports this week$/))) return `${match[1]} របាយការណ៍សប្តាហ៍នេះ`;
  if ((match = value.match(/^(\d+) people got this too$/))) return `មនុស្ស ${match[1]} នាក់ក៏ទទួលបានដែរ`;
  if ((match = value.match(/^(\d+) comments$/))) return `មតិយោបល់ ${match[1]}`;
  if ((match = value.match(/^(\d+) checks$/))) return `ការពិនិត្យ ${match[1]}`;
  if ((match = value.match(/^(\d+) signals$/))) return `សញ្ញា ${match[1]}`;
  if ((match = value.match(/^(\d+) pending$/))) return `កំពុងរង់ចាំ ${match[1]}`;
  if ((match = value.match(/^reported (.+)$/))) return `បានរាយការណ៍ ${translateToKhmer(match[1])}`;
  if ((match = value.match(/^by (.+)$/))) return `ដោយ ${match[1]}`;
  if ((match = value.match(/^(\d+) helped$/))) return `បានជួយ ${match[1]} នាក់`;
  return value;
}

export function translateToKhmer(value: string): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  return km[normalized] ?? dynamicTranslation(normalized);
}

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (value: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
const originals = new WeakMap<Text, string>();
const attributeOriginals = new WeakMap<Element, Record<string, string>>();

function translateTextNode(node: Text, language: Language) {
  const current = node.nodeValue ?? "";
  if (!originals.has(node)) originals.set(node, current);
  const original = originals.get(node) ?? current;
  const trimmed = original.trim();
  if (!trimmed) return;
  const translated = language === "km" ? translateToKhmer(trimmed) : trimmed;
  const leading = original.match(/^\s*/)?.[0] ?? "";
  const trailing = original.match(/\s*$/)?.[0] ?? "";
  node.nodeValue = `${leading}${translated}${trailing}`;
}

function translateElement(element: Element, language: Language) {
  const attributes = ["placeholder", "aria-label", "title"];
  if (!attributeOriginals.has(element)) attributeOriginals.set(element, {});
  const stored = attributeOriginals.get(element)!;
  attributes.forEach((attribute) => {
    const current = element.getAttribute(attribute);
    if (current !== null && stored[attribute] === undefined) stored[attribute] = current;
    if (stored[attribute] !== undefined) {
      element.setAttribute(
        attribute,
        language === "km" ? translateToKhmer(stored[attribute]) : stored[attribute],
      );
    }
  });
}

function translateTree(root: Node, language: Language) {
  if (root.nodeType === Node.TEXT_NODE) {
    translateTextNode(root as Text, language);
    return;
  }
  if (!(root instanceof Element) && !(root instanceof Document)) return;
  if (root instanceof Element) translateElement(root, language);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    if (node.nodeType === Node.TEXT_NODE) translateTextNode(node as Text, language);
    else translateElement(node as Element, language);
    node = walker.nextNode();
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState<Language>(() => {
    const saved = sessionStorage.getItem("safemate-language");
    if (saved === "en" || saved === "km") return saved;
    return navigator.language.toLowerCase().startsWith("km") ? "km" : "en";
  });
  const setLanguage = (next: Language) => {
    sessionStorage.setItem("safemate-language", next);
    updateLanguage(next);
  };
  useEffect(() => {
    document.documentElement.lang = language;
    translateTree(document.body, language);
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) =>
        mutation.addedNodes.forEach((node) => translateTree(node, language)),
      );
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [language]);
  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: (value) => (language === "km" ? translateToKhmer(value) : value),
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("Language context is unavailable");
  return value;
}
