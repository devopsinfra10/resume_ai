import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font, Svg, Path, Link } from '@react-pdf/renderer';
import { ResumeData } from '../types/resume';

// Register fonts
Font.register({
  family: 'Inter',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfMZg.ttf', fontWeight: 400 },
    { src: 'https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuGKYMZg.ttf', fontWeight: 600 },
    { src: 'https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZg.ttf', fontWeight: 700 },
  ],
});

Font.register({
  family: 'Source Serif',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/sourceserif4/v14/vEFy2_tTDB4M7-auWDN0ahZJW3IX2ih5nk3AucvUHf6OAVIJmeUDygwjihdqrhw.ttf', fontWeight: 400 },
    { src: 'https://fonts.gstatic.com/s/sourceserif4/v14/vEFy2_tTDB4M7-auWDN0ahZJW3IX2ih5nk3AucvUHf6OAVIJmeUDygwjisltrhw.ttf', fontWeight: 600 },
    { src: 'https://fonts.gstatic.com/s/sourceserif4/v14/vEFy2_tTDB4M7-auWDN0ahZJW3IX2ih5nk3AucvUHf6OAVIJmeUDygwjivBtrhw.ttf', fontWeight: 700 },
    { src: 'https://fonts.gstatic.com/s/sourceserif4/v14/vEF02_tTDB4M7-auWDN0ahZJW1ge6NmXpVAHV83Bfb_US2D2QYxoUKIkn98pRl9dCw.ttf', fontWeight: 400, fontStyle: 'italic' },
    { src: 'https://fonts.gstatic.com/s/sourceserif4/v14/vEF02_tTDB4M7-auWDN0ahZJW1ge6NmXpVAHV83Bfb_US2D2QYxoUKIkn98pmFhdCw.ttf', fontWeight: 600, fontStyle: 'italic' },
    { src: 'https://fonts.gstatic.com/s/sourceserif4/v14/vEF02_tTDB4M7-auWDN0ahZJW1ge6NmXpVAHV83Bfb_US2D2QYxoUKIkn98poVhdCw.ttf', fontWeight: 700, fontStyle: 'italic' },
  ],
});

Font.register({
  family: 'JetBrains Mono',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxjPQ.ttf', fontWeight: 400 },
    { src: 'https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8FqtjPQ.ttf', fontWeight: 600 },
    { src: 'https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8L6tjPQ.ttf', fontWeight: 700 },
  ],
});

export type ResumeTemplate = 'modern' | 'classic' | 'technical' | 'pro' | 'minimalist' | 'visual';

const Icon = ({ d, color, fill = false }: { d: string; color: string; fill?: boolean }) => (
  <Svg width="10" height="10" viewBox="0 0 24 24" style={{ marginRight: 6 }}>
    <Path 
      d={d} 
      fill={fill ? color : "none"} 
      stroke={fill ? "none" : color} 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
  </Svg>
);

const LinkedInIcon = ({ color }: { color: string }) => (
  <Svg width="10" height="10" viewBox="0 0 24 24" style={{ marginRight: 6 }}>
    <Path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" fill={color} />
    <Path d="M4 2a2 2 0 1 1-2 2 2 2 0 0 1 2-2z" fill={color} />
  </Svg>
);

const GitHubIcon = ({ color }: { color: string }) => (
  <Svg width="10" height="10" viewBox="0 0 24 24" style={{ marginRight: 6 }}>
    <Path 
      d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.63-.33 2.47-.33.84 0 1.68.11 2.47.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" 
      fill={color} 
    />
  </Svg>
);

const formatLink = (type: 'linkedin' | 'github' | 'website' | 'email' | 'phone', value: string) => {
  if (!value) return '';
  const trimmed = value.trim();
  if (type === 'email') return `mailto:${trimmed}`;
  if (type === 'phone') return `tel:${trimmed}`;
  
  if (trimmed.startsWith('http')) return trimmed;
  
  if (type === 'linkedin') {
    if (trimmed.toLowerCase().includes('linkedin.com')) return `https://${trimmed.replace(/^https?:\/\//, '')}`;
    return `https://linkedin.com/in/${trimmed}`;
  }
  if (type === 'github') {
    if (trimmed.toLowerCase().includes('github.com')) return `https://${trimmed.replace(/^https?:\/\//, '')}`;
    return `https://github.com/${trimmed}`;
  }
  return `https://${trimmed}`;
};

const cleanDisplay = (value: string) => {
  return value.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
};

const createStyles = (template: ResumeTemplate, expLevel: 'junior' | 'senior' = 'junior') => {
  const isPro = template === 'pro';
  const isMinimal = template === 'minimalist';
  const isVisual = template === 'visual';
  const isJunior = expLevel === 'junior';
  
  return StyleSheet.create({
    page: {
      padding: isMinimal ? (isJunior ? 40 : 60) : (isPro ? (isJunior ? 20 : 30) : (template === 'classic' ? (isJunior ? 40 : 50) : (isJunior ? 30 : 40))),
      fontFamily: template === 'classic' ? 'Source Serif' : (template === 'technical' ? 'JetBrains Mono' : 'Inter'),
      fontSize: template === 'technical' ? 9 : 10,
      color: isMinimal ? '#000000' : '#1f2937',
      lineHeight: isMinimal ? 1.6 : (isJunior ? 1.3 : 1.4),
    },
    header: {
      flexDirection: isMinimal ? 'column' : 'row',
      justifyContent: isMinimal ? 'center' : 'space-between',
      alignItems: isMinimal ? 'center' : 'flex-start',
      marginBottom: isMinimal ? (isJunior ? 20 : 40) : (isJunior ? 15 : 25),
      borderBottomWidth: (template === 'modern' || isVisual) ? 1 : 0,
      borderBottomColor: '#e2e8f0',
      paddingBottom: (template === 'modern' || isVisual) ? (isJunior ? 12 : 20) : 0,
      textAlign: isMinimal ? 'center' : 'left',
    },
    headerLeft: {
      flex: isMinimal ? 0 : 2,
      flexDirection: 'column',
    },
    headerRight: {
      flex: 1,
      flexDirection: 'column',
      alignItems: isMinimal ? 'center' : 'flex-end',
      textAlign: isMinimal ? 'center' : 'right',
      fontSize: 9,
      color: '#4b5563',
      minWidth: isMinimal ? 0 : 150,
      marginTop: isMinimal ? 10 : 0,
      lineHeight: 1.5,
    },
    name: {
      fontSize: isMinimal ? (isJunior ? 28 : 32) : (isPro ? (isJunior ? 22 : 26) : (template === 'classic' ? (isJunior ? 24 : 28) : (isJunior ? 20 : 24))),
      fontWeight: 700,
      color: '#111827',
      letterSpacing: isMinimal ? (isJunior ? -0.5 : -1) : -0.5,
      marginBottom: isJunior ? 4 : 8,
      lineHeight: 1.2,
    },
    title: {
      fontSize: isPro ? (isJunior ? 12 : 14) : (isJunior ? 10 : 12),
      fontWeight: 700,
      color: isVisual ? '#4338ca' : '#2563eb',
      textTransform: 'uppercase',
      letterSpacing: isJunior ? 1.5 : 2,
      marginTop: 2,
      marginBottom: isJunior ? 6 : 12,
    },
    section: {
      marginTop: isMinimal ? (isJunior ? 15 : 25) : (isJunior ? 10 : 15),
      marginBottom: isJunior ? 2 : 5,
    },
    sectionTitleContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: isMinimal ? (isJunior ? 8 : 15) : (isJunior ? 6 : 10),
      justifyContent: isMinimal ? 'center' : 'flex-start',
    },
    sectionBar: {
      width: isVisual ? 40 : 25,
      height: 4,
      backgroundColor: isVisual ? '#6366f1' : '#3b82f6',
      marginRight: 10,
    },
    sectionTitle: {
      fontSize: isPro ? 12 : 11,
      fontWeight: 700,
      color: template === 'technical' ? '#0891b2' : (isVisual ? '#4338ca' : '#111827'),
      textTransform: 'uppercase',
      letterSpacing: isMinimal ? 2 : 1,
    },
    summary: {
      color: '#374151',
      fontSize: 9,
      marginBottom: 5,
      textAlign: isMinimal ? 'center' : 'justify',
    },
    // Progress Bar for Visual Template
    visualSkillContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
      width: '48%',
    },
    visualSkillLabel: {
      width: 70,
      fontSize: 8,
      fontWeight: 600,
      color: '#1f2937',
    },
    visualProgressBarBg: {
      flex: 1,
      height: 4,
      backgroundColor: '#e2e8f0',
      borderRadius: 2,
      overflow: 'hidden',
    },
    visualProgressBarFill: {
      height: '100%',
      backgroundColor: '#6366f1',
    },
    // Standard layouts
    entryRow: {
      flexDirection: 'row',
      marginBottom: isJunior ? 8 : 12,
    },
    experienceItem: {
      marginBottom: isJunior ? 8 : 12,
    },
    entryLeft: {
      width: isJunior ? 70 : 80,
      fontSize: isJunior ? 8.5 : 9,
      color: '#6b7280',
      fontWeight: 500,
    },
    entryRight: {
      flex: 1,
    },
    company: {
      fontSize: isJunior ? 10 : 10.5,
      fontWeight: 700,
      color: '#111827',
    },
    role: {
      fontSize: isJunior ? 9.5 : 10,
      fontWeight: 600,
      color: '#4b5563',
      fontStyle: template === 'classic' ? 'italic' : 'normal',
    },
    bulletPoint: {
      flexDirection: 'row',
      marginTop: 2,
      paddingLeft: 4,
    },
    bullet: {
      width: 10,
      fontSize: 10,
      color: isVisual ? '#6366f1' : '#3b82f6',
      marginTop: 2,
    },
    bulletText: {
      flex: 1,
      fontSize: isJunior ? 8.5 : 9,
      color: '#374151',
      lineHeight: isJunior ? 1.3 : 1.4,
    },
    techStack: {
      marginTop: 3,
      fontSize: 8.5,
      color: '#4b5563',
      fontWeight: 600,
    },
    skillCategory: {
      flexDirection: 'row',
      marginBottom: 4,
    },
    skillCategoryLabel: {
      width: 130,
      fontWeight: 700,
      fontSize: 9.5,
      color: '#111827',
    },
    skillCategoryValues: {
      flex: 1,
      fontSize: 9,
      color: '#374151',
    },
    skillsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: isMinimal ? 'center' : 'flex-start',
    },
    skillTag: {
      backgroundColor: template === 'technical' ? '#ecfeff' : (isVisual ? '#eef2ff' : '#f3f4f6'),
      borderWidth: template === 'technical' ? 0.5 : 0,
      borderColor: '#06b6d4',
      padding: '2 6',
      borderRadius: 2,
      marginRight: 4,
      marginBottom: 4,
      fontSize: 8,
      color: '#374151',
    },
  });
};

interface Props {
  data: ResumeData;
  template?: ResumeTemplate;
  expLevel?: 'junior' | 'senior';
}

export const ResumeDocument: React.FC<Props> = ({ data, template = 'pro', expLevel = 'junior' }) => {
  const styles = createStyles(template, expLevel);
  const isPro = template === 'pro';
  const isMinimal = template === 'minimalist';
  const isVisual = template === 'visual';

  if (!data || !data.personalInfo) {
    return (
      <Document>
        <Page size="A4" style={styles.page}>
          <Text>Invalid Resume Data</Text>
        </Page>
      </Document>
    );
  }

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.name}>{data.personalInfo.fullName || "Your Name"}</Text>
            {data.personalInfo.title && (
               <Text style={[styles.title, { textAlign: isMinimal ? 'center' : 'left' }]}>
                 {data.personalInfo.title}
               </Text>
            )}
          </View>
          <View style={styles.headerRight}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
              <Icon d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l2.28-2.28a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" color={isVisual ? '#6366f1' : '#3b82f6'} />
              <Link src={formatLink('phone', data.personalInfo.phone || '')} style={{ textDecoration: 'none', color: '#4b5563' }}>
                <Text>{data.personalInfo.phone}</Text>
              </Link>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
              <Icon d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M22 6l-10 7L2 6" color={isVisual ? '#6366f1' : '#3b82f6'} />
              <Link src={formatLink('email', data.personalInfo.email || '')} style={{ textDecoration: 'none', color: '#4b5563' }}>
                <Text>{data.personalInfo.email}</Text>
              </Link>
            </View>
            {data.personalInfo.linkedin && (
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                 <LinkedInIcon color={isVisual ? '#6366f1' : '#3b82f6'} />
                 <Link src={formatLink('linkedin', data.personalInfo.linkedin)} style={{ textDecoration: 'none', color: '#4b5563' }}>
                   <Text>{cleanDisplay(data.personalInfo.linkedin)}</Text>
                 </Link>
              </View>
            )}
            {data.personalInfo.github && (
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                 <GitHubIcon color={isVisual ? '#6366f1' : '#3b82f6'} />
                 <Link src={formatLink('github', data.personalInfo.github)} style={{ textDecoration: 'none', color: '#4b5563' }}>
                   <Text>{cleanDisplay(data.personalInfo.github)}</Text>
                 </Link>
              </View>
            )}
            {data.personalInfo.website && (
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                 <Icon d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z M2 12h20 M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" color={isVisual ? '#6366f1' : '#3b82f6'} />
                 <Link src={formatLink('website', data.personalInfo.website)} style={{ textDecoration: 'none', color: '#4b5563' }}>
                   <Text>{cleanDisplay(data.personalInfo.website)}</Text>
                 </Link>
              </View>
            )}
          </View>
        </View>

        {/* Summary */}
        <View style={styles.section}>
          <View style={styles.sectionTitleContainer}>
             {(isPro || isVisual) && <View style={styles.sectionBar} />}
             <Text style={styles.sectionTitle}>Summary</Text>
          </View>
          <Text style={styles.summary}>{data.summary}</Text>
        </View>

        {/* Skills - Visual logic if template is visual */}
        {isVisual ? (
           <View style={styles.section}>
            <View style={styles.sectionTitleContainer}>
              <View style={styles.sectionBar} />
              <Text style={styles.sectionTitle}>Skills Proficiency</Text>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {data.skills.map((skill, i) => (
                <View key={i} style={styles.visualSkillContainer}>
                  <Text style={styles.visualSkillLabel}>{skill}</Text>
                  <View style={styles.visualProgressBarBg}>
                    <View style={[styles.visualProgressBarFill, { width: `${80 + (i % 3) * 10}%` }]} />
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : (
          data.skillsCategories && Object.keys(data.skillsCategories).length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionTitleContainer}>
                {(isPro || isVisual) && <View style={styles.sectionBar} />}
                <Text style={styles.sectionTitle}>Technical Expertise</Text>
              </View>
              {Object.entries(data.skillsCategories).map(([key, vals], i) => (
                <View key={i} style={styles.skillCategory}>
                  <Text style={styles.skillCategoryLabel}>{key}:</Text>
                  <Text style={styles.skillCategoryValues}>{vals.join(', ')}</Text>
                </View>
              ))}
            </View>
          ) : (
            data.skills && data.skills.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionTitleContainer}>
                  {(isPro || isVisual) && <View style={styles.sectionBar} />}
                  <Text style={styles.sectionTitle}>Expertise</Text>
                </View>
                <View style={styles.skillsGrid}>
                  {data.skills.map((skill, i) => (
                    <Text key={i} style={styles.skillTag}>{skill}</Text>
                  ))}
                </View>
              </View>
            )
          )
        )}

        {/* Experience */}
        {data.experience && data.experience.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionTitleContainer}>
              {(isPro || isVisual) && <View style={styles.sectionBar} />}
              <Text style={styles.sectionTitle}>Experience</Text>
            </View>
            {data.experience.map((exp, i) => (
              <View key={i} style={(isPro || isVisual) ? styles.entryRow : styles.experienceItem}>
                {(isPro || isVisual) && (
                  <View style={styles.entryLeft}>
                    <Text>{exp.startDate} –</Text>
                    <Text>{exp.endDate}</Text>
                  </View>
                )}
                <View style={(isPro || isVisual) ? styles.entryRight : {}}>
                  {!(isPro || isVisual) && (
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 }}>
                      <Text style={styles.company}>{exp.company}</Text>
                      <Text style={{ fontSize: 9 }}>{exp.startDate} – {exp.endDate}</Text>
                    </View>
                  )}
                  {(isPro || isVisual) && <Text style={styles.company}>{exp.company}, {exp.location}</Text>}
                  <Text style={styles.role}>{exp.role}</Text>
                  <View style={{ marginTop: 4 }}>
                    {exp.description && exp.description.map((bullet, j) => (
                      <View key={j} style={styles.bulletPoint}>
                        <Text style={styles.bullet}>{(isPro || isVisual) ? '○' : '•'}</Text>
                        <Text style={styles.bulletText}>{bullet}</Text>
                      </View>
                    ))}
                    {exp.techStack && exp.techStack.length > 0 && (
                      <Text style={styles.techStack}>Stack: {exp.techStack.join(', ')}</Text>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Projects */}
        {data.projects && data.projects.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionTitleContainer}>
              {(isPro || isVisual) && <View style={styles.sectionBar} />}
              <Text style={styles.sectionTitle}>Projects</Text>
            </View>
            {data.projects.map((proj, i) => (
              <View key={i} style={(isPro || isVisual) ? styles.entryRow : styles.experienceItem}>
                 {(isPro || isVisual) && (
                  <View style={styles.entryLeft}>
                    <Text>{proj.date}</Text>
                  </View>
                )}
                <View style={(isPro || isVisual) ? styles.entryRight : {}}>
                  <Text style={styles.company}>{proj.name}</Text>
                  <View style={{ marginTop: 2 }}>
                    {proj.description && proj.description.map((bullet, j) => (
                      <View key={j} style={styles.bulletPoint}>
                        <Text style={styles.bullet}>{(isPro || isVisual) ? '○' : '•'}</Text>
                        <Text style={styles.bulletText}>{bullet}</Text>
                      </View>
                    ))}
                    {proj.techStack && proj.techStack.length > 0 && (
                      <Text style={styles.techStack}>Stack: {proj.techStack.join(', ')}</Text>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Education */}
        {data.education && data.education.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionTitleContainer}>
              {(isPro || isVisual) && <View style={styles.sectionBar} />}
              <Text style={styles.sectionTitle}>Education</Text>
            </View>
            {data.education.map((edu, i) => (
              <View key={i} style={(isPro || isVisual) ? styles.entryRow : { marginBottom: 8 }}>
                {(isPro || isVisual) && (
                  <View style={styles.entryLeft}>
                    <Text>{edu.graduationDate}</Text>
                  </View>
                )}
                <View style={(isPro || isVisual) ? styles.entryRight : {}}>
                  <Text style={styles.company}>{edu.degree}</Text>
                  <Text style={styles.role}>{edu.institution}, {edu.location}</Text>
                  {edu.gpa && <Text style={{ fontSize: 9 }}>CGPA: {edu.gpa}</Text>}
                </View>
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
};

