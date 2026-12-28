// Content carried over unchanged from the original frontend/about.html.
export const profile = {
  name: 'Sayan Ghosh',
  cv: 'https://drive.google.com/file/d/1-3yFMiqhVGIGXyzUb_UCXPsZheVZR7HQ/view?usp=sharing',
  statement:
    "I'm Sayan Ghosh from Contai, East Midnapore, West Bengal. I completed my Master's degree in Computer Science in 2024 from Vidyasagar University. I have 9+ months of experience as a Software Developer, working across frontend, backend, and cloud-based solutions.",
  stats: [
    { value: 3, suffix: '+', label: 'Projects completed' },
    { value: 1, suffix: '+', label: 'Years of experience' },
    { text: '2024', label: "Master's in Computer Science" },
    { text: '2022', label: "Bachelor's in Computer Science" },
  ] as { value?: number; suffix?: string; text?: string; label: string }[],
  skills: [
    { name: 'Python', level: 80 },
    { name: 'SQL', level: 80 },
    { name: 'Flask', level: 80 },
    { name: 'PySpark', level: 60 },
    { name: 'ADF', level: 65 },
    { name: 'Power BI', level: 70 },
    { name: 'IICS', level: 40 },
    { name: 'Angular 19', level: 60 },
  ],
  experience: [
    {
      period: 'Oct 2024 — Present',
      title: 'Software Developer',
      org: 'Aiinhome Technologies Pvt. Ltd.',
      points: [
        'Working as a Software Developer with expertise in Python, Flask, and SQL.',
        'Optimizing SQL queries, stored procedures, and functions for performance.',
        'Developing and maintaining data pipelines using ADF & IICS.',
      ],
    },
  ],
  education: [
    {
      period: '2022 — 2024',
      title: "Master's Degree — Computer Science",
      org: 'Vidyasagar University, Midnapore, West Bengal',
    },
    {
      period: '2019 — 2022',
      title: "Bachelor's Degree — Computer Science",
      org: 'Vidyasagar University, Midnapore, West Bengal',
    },
    {
      period: '2015 — 2019',
      title: 'Secondary & Higher Secondary — Science',
      org: 'Contai High School, Contai, Purba Midnapore, West Bengal',
    },
  ],
  // Carried over from the original frontend/contact.html (its phone line was just "+91", so it is omitted).
  contact: {
    intro:
      "I'm available for freelance work. If you have a project you'd like to start, need help with something, or just want to say hello — feel free to get in touch!",
    address: 'Newtown, Kolkata - 700156',
    email: 'ghoshsayan5205@gmail.com',
    languages: 'Bengali, English, Hindi',
    socials: [
      { label: 'GitHub', href: 'https://github.com/Sayan520' },
      { label: 'LinkedIn', href: 'https://linkedin.com/in/sayaan-ghosh' },
      { label: 'Instagram', href: 'https://www.instagram.com/mr_saayaann' },
      { label: 'Facebook', href: 'https://www.facebook.com/sayan.ghosh.918108' },
    ],
  },
};
