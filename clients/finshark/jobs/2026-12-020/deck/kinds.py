"""What changes between the three pitches. Same design, prices, terms, videos and client list in all of them.
Each says what we explain, never that we have done law or study abroad work before: the drawn screens are tagged "Example"."""
import illus as I
import topics
KINDS = {
"finance": dict(
    file="finance", title="Finance explainers", h1=("We make finance", "easy to understand."),
    sub=("Shares, insurance, loans and savings, explained in short videos.", "For banks, insurers, brokers and capitals."),
    watch="Tap to watch.", chips=("We can also explain", ("Loans", "Tax", "Savings", "Payments", "Remittance")),
    uses=(("Customers", "“How does an IPO work?”", "WhatsApp, website, email and social"), ("Staff training", "“How do right shares work?”", "Agents, branch counters, field staff, new joiners"),
          ("CSR and community", "“Is my money safe in a bank?”", "Literacy programmes and local sessions"), ("Schools and colleges", "“What is interest?”", "Classrooms, business courses and clubs")),
    posts=("10,000<br />customers", "Saturday<br />money class"),
    advice=("Do you give financial advice?", "No. We explain. Advice stays with you."), team="Your team approves the script first.", topic="Loan EMI", you="Your company name, and service 1 or 2", talks="Your expert talks. We make it easy to follow.",
    qa=(("We already have a video team.", "Good. Give us the hard topics. They keep doing the rest."), ("Can agents and branches share it?", "Yes. Once paid it is yours, with no watermark.")),
    tsub="One example for each kind of company.", topics=topics.FINANCE, art=None),
"consultancy": dict(
    file="consultancy", title="Study abroad explainers", h1=("We make study abroad", "easy to understand."),
    sub=("Visas, NOC, courses and documents, explained in short videos.", "For education consultancies."),
    watch="Shares are hard to explain. Watch how we do it.", chips=("We can explain", ("Visa rules", "NOC", "Documents", "Courses", "Life abroad")),
    uses=(("Students and parents", "“What is an NOC?”", "WhatsApp, website, email and social"), ("Counsellor training", "“Which papers do we ask for?”", "New counsellors, branches, front desk"),
          ("Seminars and fairs", "“Can I work while I study?”", "Education fairs and information sessions"), ("Schools and colleges", "“How do I choose a course?”", "Classrooms, career days and clubs")),
    posts=("1,000<br />students", "Saturday<br />visa class"),
    advice=("Do you give visa advice?", "No. We explain. Advice stays with your counsellors."), team="Your team approves the script first.", topic="What is an NOC?", you="Your consultancy name, and service 1 or 2", talks="Your counsellor talks. We make it easy to follow.",
    qa=(("Visa rules change. What then?", "We check the official source again before each new video."), ("Can counsellors and branches share it?", "Yes. Once paid it is yours, with no watermark.")),
    tsub="Six questions your students ask, as short videos.",
    art=dict(art="cap", note=("Student", "NOC"), script=("Bidesh padhna", "NOC", "chahinchha"), mark=34, big=("NOC", 24), small="Bidesh padhna", say=("NOC", "kina?"),
             caption=("Bidesh padhna", "jane? Pahila", "NOC bujhnus.", "#StudyAbroad"), ask="NOC ke ho?", board=("Course", ("Country", "Cost", "Career"))),
    frames={
            "quality.jpg": ("NOC", I.doc("NOC"), ("NOC", "ke ho?")), "step_graphics.jpg": ("Documents", I.checks("Passport", "Offer letter", "Marksheet"), ("ke ke", "chahinchha?")),
            "use_school.jpg": ("Student life", I.cards("Study", "Work"), ("padhdai", "kaam?"))},
    # the study abroad job leads here (Sahil, 24 Dec)
    clients=(("Global Reach<br />Nepal summit", "Promo video collaboration, via Straw Holdings"), ("Nepal Life Insurance", "via Marching Ants"), ("Nepal Life<br />× eSewa", "via Marching Ants")), topics=topics.CONSULT,
    after=dict(ttl="Visa", cap=("interview ma", "ke sodhchha?"), card=("Documents", ("Passport", "Offer letter", "Marksheet")), front="passport")),
"legal": dict(
    file="legal", title="Law and tax explainers", h1=("We make the law", "easy to understand."),
    sub=("Contracts, notices, property and tax, explained in short videos.", "For law firms, tax and audit firms."),
    watch="Shares are hard to explain. Watch how we do it.", chips=("We can explain", ("Contracts", "Property", "Notices", "Company law", "PAN and VAT")),
    uses=(("Clients", "“What is a legal notice?”", "WhatsApp, website, email and social"), ("Staff training", "“Which papers do we ask for?”", "Juniors, interns, front desk, client teams"),
          ("Legal awareness", "“What can a tenant ask for?”", "Awareness programmes and local sessions"), ("Schools and colleges", "“What is a contract?”", "Classrooms, law and business courses")),
    posts=("10 years<br />of service", "Saturday<br />legal class"),
    advice=("Do you give legal or tax advice?", "No. We explain. It stays public education."), team="Your lawyer or auditor approves first.", topic="Before you sign a contract", you="Your firm name, and service 1 or 2", talks="Your lawyer or auditor talks. We make it easy to follow.",
    qa=(("Will you use our clients’ cases?", "No. We explain the rule, never a client’s case."), ("Can we share it with clients and staff?", "Yes. Once paid it is yours, with no watermark.")),
    tsub="Six questions your clients ask, as short videos.",
    art=dict(art="scales", note=("Rent", "contract"), script=("Sahi garnu", "aghi sabai", "padhnus"), mark=66, big=("Contract", 14.5), small="Sahi garnu aghi", say=("sahi garnu", "aghi"),
             caption=("Sahi garnu", "aghi yo tin", "kura hernus.", "#Contract"), ask="Notice aayo!"),
    frames={
            "quality.jpg": ("Legal notice", I.doc("Notice"), ("notice aayo,", "aba ke?")), "step_graphics.jpg": ("Papers", I.checks("Citizenship", "Agreement", "Receipts"), ("ke ke", "chahinchha?")),
            "use_school.jpg": ("Rent", I.cards("Owner", "Tenant"), ("kasko", "ke adhikar?"))}, topics=topics.LEGAL,
    after=dict(ttl="Law", cap=("sahi garnu aghi", "ke herne?"), card=("Contract", ("Who", "What", "When")), front="contract")),
}
