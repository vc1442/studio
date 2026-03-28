export type CareerOpportunity = {
  [field: string]: string[];
};

export type SeriesData = {
  seriesCode: string;
  subjects: string[];
  opportunities: CareerOpportunity;
};

export const careerData = {
  general: {
    science: [
      {
        seriesCode: 'S1',
        subjects: ['Pure Maths with Mechanics', 'Physics', 'Chemistry', 'Further Maths', 'Computer Sciences'],
        opportunities: {
          "Engineering": ["Civil Engineering", "Mechanical Engineering", "Electrical Engineering", "Aerospace Engineering", "Chemical Engineering", "Software Engineering"],
          "Physical Sciences": ["Physics", "Material Science", "Geophysics", "Astronomy"],
          "Computer Science": ["Artificial Intelligence", "Data Science", "Cybersecurity", "Network Administration"],
          "Mathematics & Statistics": ["Actuarial Science", "Operations Research", "Financial Analysis", "Biostatistics"]
        }
      },
      {
        seriesCode: 'S2',
        subjects: ['Biology', 'Chemistry', 'Pure Maths with Mechanics', 'Physics', 'Computer Sciences'],
        opportunities: {
            "Medical Fields": ["Medicine (MD)", "Pharmacy", "Dentistry", "Veterinary Medicine", "Nursing", "Medical Laboratory Science"],
            "Biological Sciences": ["Biotechnology", "Genetics", "Microbiology", "Biochemistry", "Marine Biology"],
            "Environmental Science": ["Ecology", "Conservation", "Environmental Management"],
            "Agriculture": ["Agronomy", "Food Science", "Horticulture"]
        }
      },
       {
        seriesCode: 'S3',
        subjects: ['Biology', 'Chemistry', 'Pure Maths with Statistics', 'Geography', 'Computer Sciences'],
        opportunities: {
            "Health & Allied Sciences": ["Public Health", "Nutrition and Dietetics", "Physiotherapy", "Epidemiology"],
            "Data & Earth Sciences": ["Data Analysis", "Geographic Information Systems (GIS)", "Environmental Planning", "Demography"],
            "Business & Finance": ["Business Analytics", "Economics", "Insurance"],
            "Education": ["Science Education", "Geography Education"]
        }
      },
    ],
    arts: [
       {
        seriesCode: 'A1',
        subjects: ['Literature in English', 'History', 'French', 'Philosophy', 'Info and Comm. Tech'],
        opportunities: {
            "Law & Legal Services": ["Barrister", "Solicitor", "Judge", "Corporate Lawyer", "Human Rights Advocate"],
            "Media & Communication": ["Journalism", "Public Relations", "Broadcasting", "Digital Marketing"],
            "International Relations": ["Diplomacy", "Foreign Service", "International Development"],
            "Education & Academia": ["Teaching (Arts)", "University Lecturer", "Linguistics"]
        }
      },
      {
        seriesCode: 'A2',
        subjects: ['History', 'Economics', 'Geography', 'Pure Maths with Statistics', 'Info and Comm. Tech'],
        opportunities: {
            "Business & Management": ["Business Administration", "Marketing", "Human Resource Management", "Logistics & Supply Chain"],
            "Finance & Economics": ["Banking", "Accounting", "Financial Planning", "Economic Policy Analysis"],
            "Urban & Regional Planning": ["Urban Planning", "Transport Management", "Real Estate Development"],
            "Public Administration": ["Civil Service", "Policy Making", "Non-Profit Management"]
        }
      },
    ]
  },
  technical: {
      science: [], // Placeholder for future expansion
      arts: [] // Placeholder for future expansion
  }
};
