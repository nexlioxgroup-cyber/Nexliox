'use client';

import { useState } from 'react';
import { User, Briefcase, GraduationCap, Mail, Phone, MapPin, Calendar, Building, Award, ExternalLink, Plus, Trash2, Edit3, Download, Share, Eye, Heart, Star, Globe } from 'lucide-react';

const ResumeBuilderPage = () => {
  const [activeSection, setActiveSection] = useState('personal');
  const [resume, setResume] = useState({
    personal: {
      firstName: 'John',
      lastName: 'Doe',
      title: 'Senior Software Engineer',
      email: 'john.doe@example.com',
      phone: '+1 (555) 123-4567',
      location: 'San Francisco, CA',
      website: 'johndoe.dev',
      summary: 'Experienced software engineer with 8+ years of expertise in building scalable web applications using modern technologies. Passionate about creating efficient, reusable, and reliable code.'
    },
    experience: [
      {
        id: 'e1',
        company: 'TechCorp',
        position: 'Senior Software Engineer',
        startDate: '2020-01',
        endDate: 'Present',
        location: 'San Francisco, CA',
        description: 'Led development of microservices architecture that improved system performance by 40%. Mentored junior developers and implemented CI/CD pipelines.'
      },
      {
        id: 'e2',
        company: 'InnovateX',
        position: 'Software Engineer',
        startDate: '2017-06',
        endDate: '2019-12',
        location: 'New York, NY',
        description: 'Developed and maintained web applications using React and Node.js. Collaborated with cross-functional teams to deliver high-quality products.'
      }
    ],
    education: [
      {
        id: 'ed1',
        institution: 'Stanford University',
        degree: 'M.S. Computer Science',
        field: 'Software Engineering',
        startDate: '2015-09',
        endDate: '2017-05',
        description: 'Specialized in distributed systems and machine learning.'
      },
      {
        id: 'ed2',
        institution: 'University of California',
        degree: 'B.S. Computer Science',
        field: 'Computer Science',
        startDate: '2011-09',
        endDate: '2015-05',
        description: 'Graduated with honors. Minor in Mathematics.'
      }
    ],
    skills: [
      { id: 's1', name: 'JavaScript', level: 'Expert' },
      { id: 's2', name: 'React', level: 'Expert' },
      { id: 's3', name: 'Node.js', level: 'Advanced' },
      { id: 's4', name: 'Python', level: 'Intermediate' },
      { id: 's5', name: 'TypeScript', level: 'Advanced' },
      { id: 's6', name: 'AWS', level: 'Intermediate' }
    ],
    projects: [
      {
        id: 'p1',
        title: 'E-commerce Platform',
        description: 'Built a full-stack e-commerce platform with React, Node.js, and PostgreSQL. Improved checkout conversion by 25%.',
        technologies: ['React', 'Node.js', 'PostgreSQL', 'Stripe'],
        link: 'https://ecommerce-demo.com'
      }
    ],
    languages: [
      { id: 'l1', name: 'English', proficiency: 'Native' },
      { id: 'l2', name: 'Spanish', proficiency: 'Conversational' }
    ]
  });

  const [previewMode, setPreviewMode] = useState(false);

  const addExperience = () => {
    setResume(prev => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          id: `e${prev.experience.length + 1}`,
          company: '',
          position: '',
          startDate: '',
          endDate: '',
          location: '',
          description: ''
        }
      ]
    }));
  };

  const updateExperience = (id: string, field: string, value: string) => {
    setResume(prev => ({
      ...prev,
      experience: prev.experience.map(exp => 
        exp.id === id ? { ...exp, [field]: value } : exp
      )
    }));
  };

  const removeExperience = (id: string) => {
    setResume(prev => ({
      ...prev,
      experience: prev.experience.filter(exp => exp.id !== id)
    }));
  };

  const addEducation = () => {
    setResume(prev => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `ed${prev.education.length + 1}`,
          institution: '',
          degree: '',
          field: '',
          startDate: '',
          endDate: '',
          description: ''
        }
      ]
    }));
  };

  const updateEducation = (id: string, field: string, value: string) => {
    setResume(prev => ({
      ...prev,
      education: prev.education.map(ed => 
        ed.id === id ? { ...ed, [field]: value } : ed
      )
    }));
  };

  const removeEducation = (id: string) => {
    setResume(prev => ({
      ...prev,
      education: prev.education.filter(ed => ed.id !== id)
    }));
  };

  const addSkill = () => {
    setResume(prev => ({
      ...prev,
      skills: [
        ...prev.skills,
        {
          id: `s${prev.skills.length + 1}`,
          name: '',
          level: 'Beginner'
        }
      ]
    }));
  };

  const updateSkill = (id: string, field: string, value: string) => {
    setResume(prev => ({
      ...prev,
      skills: prev.skills.map(skill => 
        skill.id === id ? { ...skill, [field]: value } : skill
      )
    }));
  };

  const removeSkill = (id: string) => {
    setResume(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill.id !== id)
    }));
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Beginner': return 'bg-gray-200';
      case 'Intermediate': return 'bg-blue-200';
      case 'Advanced': return 'bg-purple-200';
      case 'Expert': return 'bg-indigo-200';
      default: return 'bg-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="lg:w-1/4">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              <h1 className="text-xl font-bold text-gray-900 mb-6">Resume Builder</h1>
              
              <div className="space-y-2 mb-6">
                <button 
                  onClick={() => setActiveSection('personal')}
                  className={`w-full text-left px-4 py-2 rounded-lg ${
                    activeSection === 'personal' 
                      ? 'bg-blue-100 text-blue-700 font-medium' 
                      : 'hover:bg-gray-100'
                  }`}
                >
                  Personal Information
                </button>
                <button 
                  onClick={() => setActiveSection('experience')}
                  className={`w-full text-left px-4 py-2 rounded-lg ${
                    activeSection === 'experience' 
                      ? 'bg-blue-100 text-blue-700 font-medium' 
                      : 'hover:bg-gray-100'
                  }`}
                >
                  Experience
                </button>
                <button 
                  onClick={() => setActiveSection('education')}
                  className={`w-full text-left px-4 py-2 rounded-lg ${
                    activeSection === 'education' 
                      ? 'bg-blue-100 text-blue-700 font-medium' 
                      : 'hover:bg-gray-100'
                  }`}
                >
                  Education
                </button>
                <button 
                  onClick={() => setActiveSection('skills')}
                  className={`w-full text-left px-4 py-2 rounded-lg ${
                    activeSection === 'skills' 
                      ? 'bg-blue-100 text-blue-700 font-medium' 
                      : 'hover:bg-gray-100'
                  }`}
                >
                  Skills
                </button>
                <button 
                  onClick={() => setActiveSection('projects')}
                  className={`w-full text-left px-4 py-2 rounded-lg ${
                    activeSection === 'projects' 
                      ? 'bg-blue-100 text-blue-700 font-medium' 
                      : 'hover:bg-gray-100'
                  }`}
                >
                  Projects
                </button>
                <button 
                  onClick={() => setActiveSection('languages')}
                  className={`w-full text-left px-4 py-2 rounded-lg ${
                    activeSection === 'languages' 
                      ? 'bg-blue-100 text-blue-700 font-medium' 
                      : 'hover:bg-gray-100'
                  }`}
                >
                  Languages
                </button>
              </div>
              
              <div className="flex space-x-3">
                <button 
                  onClick={() => setPreviewMode(!previewMode)}
                  className="flex-1 flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  {previewMode ? 'Edit' : 'Preview'}
                </button>
                <button className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200">
                  <Download className="h-4 w-4" />
                </button>
                <button className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200">
                  <Share className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:w-3/4">
            {previewMode ? (
              <div className="bg-white rounded-lg shadow-sm p-8">
                {/* Header */}
                <div className="text-center mb-8">
                  <h1 className="text-3xl font-bold text-gray-900">
                    {resume.personal.firstName} {resume.personal.lastName}
                  </h1>
                  <p className="text-lg text-gray-600 mt-1">{resume.personal.title}</p>
                  <div className="flex flex-wrap justify-center gap-4 mt-4 text-sm text-gray-600">
                    <span className="flex items-center">
                      <Mail className="h-4 w-4 mr-1" />
                      {resume.personal.email}
                    </span>
                    <span className="flex items-center">
                      <Phone className="h-4 w-4 mr-1" />
                      {resume.personal.phone}
                    </span>
                    <span className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {resume.personal.location}
                    </span>
                    <span className="flex items-center">
                      <Globe className="h-4 w-4 mr-1" />
                      {resume.personal.website}
                    </span>
                  </div>
                </div>

                {/* Summary */}
                <div className="mb-8">
                  <h2 className="text-xl font-bold text-gray-900 border-b border-gray-300 pb-2 mb-3">Summary</h2>
                  <p className="text-gray-700">{resume.personal.summary}</p>
                </div>

                {/* Experience */}
                <div className="mb-8">
                  <h2 className="text-xl font-bold text-gray-900 border-b border-gray-300 pb-2 mb-3">Experience</h2>
                  {resume.experience.map((exp) => (
                    <div key={exp.id} className="mb-4">
                      <div className="flex justify-between">
                        <h3 className="font-bold text-gray-900">{exp.position}</h3>
                        <span className="text-gray-600">{formatDate(exp.startDate)} - {exp.endDate === 'Present' ? 'Present' : formatDate(exp.endDate)}</span>
                      </div>
                      <p className="text-gray-700 font-medium">{exp.company} • {exp.location}</p>
                      <p className="text-gray-700 mt-2">{exp.description}</p>
                    </div>
                  ))}
                </div>

                {/* Education */}
                <div className="mb-8">
                  <h2 className="text-xl font-bold text-gray-900 border-b border-gray-300 pb-2 mb-3">Education</h2>
                  {resume.education.map((edu) => (
                    <div key={edu.id} className="mb-4">
                      <div className="flex justify-between">
                        <h3 className="font-bold text-gray-900">{edu.degree}</h3>
                        <span className="text-gray-600">{formatDate(edu.startDate)} - {formatDate(edu.endDate)}</span>
                      </div>
                      <p className="text-gray-700 font-medium">{edu.institution} • {edu.field}</p>
                      <p className="text-gray-700 mt-2">{edu.description}</p>
                    </div>
                  ))}
                </div>

                {/* Skills */}
                <div className="mb-8">
                  <h2 className="text-xl font-bold text-gray-900 border-b border-gray-300 pb-2 mb-3">Skills</h2>
                  <div className="flex flex-wrap gap-2">
                    {resume.skills.map((skill) => (
                      <span 
                        key={skill.id} 
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getLevelColor(skill.level)}`}
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Projects */}
                <div className="mb-8">
                  <h2 className="text-xl font-bold text-gray-900 border-b border-gray-300 pb-2 mb-3">Projects</h2>
                  {resume.projects.map((project) => (
                    <div key={project.id} className="mb-4">
                      <div className="flex justify-between">
                        <h3 className="font-bold text-gray-900">{project.title}</h3>
                        {project.link && (
                          <a href={project.link} className="text-blue-600 hover:text-blue-800 text-sm flex items-center">
                            <ExternalLink className="h-4 w-4 mr-1" />
                            View Project
                          </a>
                        )}
                      </div>
                      <p className="text-gray-700 mt-2">{project.description}</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {project.technologies.map((tech, index) => (
                          <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Languages */}
                <div>
                  <h2 className="text-xl font-bold text-gray-900 border-b border-gray-300 pb-2 mb-3">Languages</h2>
                  <div className="grid grid-cols-2 gap-4">
                    {resume.languages.map((lang) => (
                      <div key={lang.id} className="flex justify-between">
                        <span className="font-medium">{lang.name}</span>
                        <span className="text-gray-600">{lang.proficiency}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm p-6">
                {activeSection === 'personal' && (
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Personal Information</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                        <input
                          type="text"
                          value={resume.personal.firstName}
                          onChange={(e) => setResume({...resume, personal: {...resume.personal, firstName: e.target.value}})}
                          className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                        <input
                          type="text"
                          value={resume.personal.lastName}
                          onChange={(e) => setResume({...resume, personal: {...resume.personal, lastName: e.target.value}})}
                          className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Professional Title</label>
                        <input
                          type="text"
                          value={resume.personal.title}
                          onChange={(e) => setResume({...resume, personal: {...resume.personal, title: e.target.value}})}
                          className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input
                          type="email"
                          value={resume.personal.email}
                          onChange={(e) => setResume({...resume, personal: {...resume.personal, email: e.target.value}})}
                          className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                        <input
                          type="text"
                          value={resume.personal.phone}
                          onChange={(e) => setResume({...resume, personal: {...resume.personal, phone: e.target.value}})}
                          className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                        <input
                          type="text"
                          value={resume.personal.location}
                          onChange={(e) => setResume({...resume, personal: {...resume.personal, location: e.target.value}})}
                          className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Website/Portfolio</label>
                        <input
                          type="text"
                          value={resume.personal.website}
                          onChange={(e) => setResume({...resume, personal: {...resume.personal, website: e.target.value}})}
                          className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div className="mt-6">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Professional Summary</label>
                      <textarea
                        value={resume.personal.summary}
                        onChange={(e) => setResume({...resume, personal: {...resume.personal, summary: e.target.value}})}
                        rows={4}
                        className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                )}

                {activeSection === 'experience' && (
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-bold text-gray-900">Work Experience</h2>
                      <button 
                        onClick={addExperience}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Experience
                      </button>
                    </div>
                    <div className="space-y-6">
                      {resume.experience.map((exp) => (
                        <div key={exp.id} className="border border-gray-300 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-4">
                            <h3 className="font-bold text-gray-900">Experience #{resume.experience.findIndex(e => e.id === exp.id) + 1}</h3>
                            <button 
                              onClick={() => removeExperience(exp.id)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                              <input
                                type="text"
                                value={exp.company}
                                onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
                              <input
                                type="text"
                                value={exp.position}
                                onChange={(e) => updateExperience(exp.id, 'position', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                              <input
                                type="month"
                                value={exp.startDate}
                                onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                              <input
                                type="month"
                                value={exp.endDate}
                                onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                              <input
                                type="text"
                                value={exp.location}
                                onChange={(e) => updateExperience(exp.id, 'location', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </div>
                          <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea
                              value={exp.description}
                              onChange={(e) => updateExperience(exp.id, 'description', e.target.value)}
                              rows={3}
                              className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeSection === 'education' && (
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-bold text-gray-900">Education</h2>
                      <button 
                        onClick={addEducation}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Education
                      </button>
                    </div>
                    <div className="space-y-6">
                      {resume.education.map((edu) => (
                        <div key={edu.id} className="border border-gray-300 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-4">
                            <h3 className="font-bold text-gray-900">Education #{resume.education.findIndex(e => e.id === edu.id) + 1}</h3>
                            <button 
                              onClick={() => removeEducation(edu.id)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Institution</label>
                              <input
                                type="text"
                                value={edu.institution}
                                onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Degree</label>
                              <input
                                type="text"
                                value={edu.degree}
                                onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Field of Study</label>
                              <input
                                type="text"
                                value={edu.field}
                                onChange={(e) => updateEducation(edu.id, 'field', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                              <input
                                type="month"
                                value={edu.startDate}
                                onChange={(e) => updateEducation(edu.id, 'startDate', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                              <input
                                type="month"
                                value={edu.endDate}
                                onChange={(e) => updateEducation(edu.id, 'endDate', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </div>
                          <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea
                              value={edu.description}
                              onChange={(e) => updateEducation(edu.id, 'description', e.target.value)}
                              rows={3}
                              className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeSection === 'skills' && (
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-bold text-gray-900">Skills</h2>
                      <button 
                        onClick={addSkill}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Skill
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {resume.skills.map((skill) => (
                        <div key={skill.id} className="border border-gray-300 rounded-lg p-4 flex justify-between items-center">
                          <div className="flex-1">
                            <input
                              type="text"
                              value={skill.name}
                              onChange={(e) => updateSkill(skill.id, 'name', e.target.value)}
                              placeholder="Skill name"
                              className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <select
                              value={skill.level}
                              onChange={(e) => updateSkill(skill.id, 'level', e.target.value)}
                              className="mt-2 w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="Beginner">Beginner</option>
                              <option value="Intermediate">Intermediate</option>
                              <option value="Advanced">Advanced</option>
                              <option value="Expert">Expert</option>
                            </select>
                          </div>
                          <button 
                            onClick={() => removeSkill(skill.id)}
                            className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeSection === 'projects' && (
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Projects</h2>
                    <div className="space-y-6">
                      {resume.projects.map((project) => (
                        <div key={project.id} className="border border-gray-300 rounded-lg p-4">
                          <h3 className="font-bold text-gray-900 mb-4">Project</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Project Title</label>
                              <input
                                type="text"
                                value={project.title}
                                onChange={(e) => setResume({...resume, projects: resume.projects.map(p => p.id === project.id ? {...p, title: e.target.value} : p)})}
                                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Project Link</label>
                              <input
                                type="text"
                                value={project.link}
                                onChange={(e) => setResume({...resume, projects: resume.projects.map(p => p.id === project.id ? {...p, link: e.target.value} : p)})}
                                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </div>
                          <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea
                              value={project.description}
                              onChange={(e) => setResume({...resume, projects: resume.projects.map(p => p.id === project.id ? {...p, description: e.target.value} : p)})}
                              rows={3}
                              className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Technologies Used</label>
                            <input
                              type="text"
                              value={project.technologies.join(', ')}
                              onChange={(e) => setResume({...resume, projects: resume.projects.map(p => p.id === project.id ? {...p, technologies: e.target.value.split(', ')} : p)})}
                              placeholder="e.g., React, Node.js, PostgreSQL"
                              className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeSection === 'languages' && (
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Languages</h2>
                    <div className="space-y-4">
                      {resume.languages.map((lang) => (
                        <div key={lang.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                          <div>
                            <input
                              type="text"
                              value={lang.name}
                              onChange={(e) => setResume({...resume, languages: resume.languages.map(l => l.id === lang.id ? {...l, name: e.target.value} : l)})}
                              placeholder="Language"
                              className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <select
                              value={lang.proficiency}
                              onChange={(e) => setResume({...resume, languages: resume.languages.map(l => l.id === lang.id ? {...l, proficiency: e.target.value} : l)})}
                              className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="Native">Native</option>
                              <option value="Fluent">Fluent</option>
                              <option value="Advanced">Advanced</option>
                              <option value="Intermediate">Intermediate</option>
                              <option value="Beginner">Beginner</option>
                              <option value="Conversational">Conversational</option>
                            </select>
                          </div>
                          <button 
                            onClick={() => setResume({...resume, languages: resume.languages.filter(l => l.id !== lang.id)})}
                            className="p-2 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      <button 
                        onClick={() => setResume({...resume, languages: [...resume.languages, { id: `l${resume.languages.length + 1}`, name: '', proficiency: 'Intermediate' }]})}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Language
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilderPage;