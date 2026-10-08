import { mockUsers } from '../mocks/mockUsers';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getProfiles = () => {
  const localProfiles = localStorage.getItem('candidateProfiles');
  if (localProfiles) return JSON.parse(localProfiles);
  
  // Extract initial profiles from mockUsers
  const initialProfiles = {};
  mockUsers.filter(u => u.role === 'CANDIDATE').forEach(u => {
    initialProfiles[u.id] = {
      ...u.profile,
      educations: [],
      experiences: [],
      skills: u.profile.skills || [],
      certifications: [],
      cv: null
    };
  });
  localStorage.setItem('candidateProfiles', JSON.stringify(initialProfiles));
  return initialProfiles;
};

const saveProfiles = (profiles) => {
  localStorage.setItem('candidateProfiles', JSON.stringify(profiles));
};

export const candidateService = {
  getProfile: async (candidateId) => {
    await delay(300);
    const profiles = getProfiles();
    return profiles[candidateId] || null;
  },

  updateProfileInfo: async (candidateId, profileData) => {
    await delay(300);
    const profiles = getProfiles();
    if (!profiles[candidateId]) profiles[candidateId] = {};
    profiles[candidateId] = { ...profiles[candidateId], ...profileData };
    saveProfiles(profiles);
    return profiles[candidateId];
  },

  updateCV: async (candidateId, cvFile) => {
    await delay(500);
    const profiles = getProfiles();
    
    // Simulate upload by saving metadata
    const cvData = {
      filename: cvFile.name,
      type: cvFile.type,
      size: cvFile.size,
      uploadedAt: new Date().toISOString()
    };
    
    if (!profiles[candidateId]) profiles[candidateId] = {};
    profiles[candidateId].cv = cvData;
    saveProfiles(profiles);
    return cvData;
  },
  
  deleteCV: async (candidateId) => {
    await delay(300);
    const profiles = getProfiles();
    if (profiles[candidateId]) {
      profiles[candidateId].cv = null;
      saveProfiles(profiles);
    }
  },

  // Generic array update for education, experience, skills, certifications
  updateSection: async (candidateId, sectionName, dataArray) => {
    await delay(300);
    const profiles = getProfiles();
    if (!profiles[candidateId]) profiles[candidateId] = {};
    profiles[candidateId][sectionName] = dataArray;
    saveProfiles(profiles);
    return dataArray;
  },

  updateCVsList: async (candidateId, cvsArray) => {
    await delay(300);
    const profiles = getProfiles();
    if (!profiles[candidateId]) profiles[candidateId] = {};
    
    profiles[candidateId].cvs = cvsArray;
    
    // Sync legacy primary CV field
    const primaryCv = cvsArray.find(c => c.isPrimary) || null;
    profiles[candidateId].cv = primaryCv;
    
    saveProfiles(profiles);
    return profiles[candidateId];
  },
  
  calculateCompletion: (profile) => {
    if (!profile) return 0;
    let score = 0;
    if (profile.firstName && profile.lastName) score += 20;
    if (profile.title || profile.summary) score += 20;
    if (profile.educations && profile.educations.length > 0) score += 15;
    if (profile.experiences && profile.experiences.length > 0) score += 15;
    if (profile.skills && profile.skills.length > 0) score += 10;
    if (profile.cv) score += 20;
    return score;
  }
};
