export type Locale = 'en' | 'vi';

export interface Translations {
  nav: {
    summary: string;
    experience: string;
    works: string;
    skills: string;
    education: string;
    contact: string;
  };
  header: {
    role: string;
    contactBtn: string;
    shareTooltip: string;
    shareCopied: string;
    langTooltip: string;
  };
  hero: {
    eyebrow: string;
    roleHeadline: string;
    readStoryLabel: string;
    bioLeadPrefix: string;
    bioLeadHighlight1: string;
    bioLeadHighlight2: string;
    bioLeadAnd: string;
    bioLeadHighlight3: string;
    bioLeadSuffix: string;
    copyEmailTitle: string;
    copyEmailToastPrefix: string;
    copyEmailToastSuffix: string;
    downloadCv: string;
    downloadCvHint: string;
    viewWork: string;
    contactMe: string;
    metricsCaption: string;
    metricsAriaLabel: string;
  };
  experience: {
    eyebrow: string;
    title: string;
    subtitle: string;
    companyBadge: string;
    liveAppBtn: string;
    pipelineTitle: string;
    pipelineSubtitle: string;
    deliverablesTitle: string;
    techStackTitle: string;
    automationEyebrow: string;
    automationSubtitle: string;
  };
  works: {
    eyebrow: string;
    title: string;
    subtitle: string;
    sourceCodeBtn: string;
    liveDemoBtn: string;
    viewGallery: string;
    architectureTitle: string;
    specsTitle: string;
    uiConceptBadge: string;
    laptopMockup: {
      windowTitle: string;
      consoleTitle: string;
      apiSummary: string;
      stackLabel: string;
      modulePortalsTitle: string;
      modulePortalsDetail: string;
      modulePaymentsTitle: string;
      modulePaymentsDetail: string;
      moduleChatTitle: string;
      moduleChatDetail: string;
      moduleAnalyticsTitle: string;
      moduleAnalyticsDetail: string;
    };
    dividerAriaPrefix: string;
    laptopSelectorLabel: string;
    tabletSelectorLabel: string;
    phoneSelectorLabel: string;
    laptopAriaLabel: string;
    tabletAriaLabel: string;
    phoneAriaLabel: string;
    openFullscreenPreview: string;
    tabletBadgeLabel: string;
    phoneBadgeLabel: string;
    tapToZoom: string;
    prevScreenshot: string;
    nextScreenshot: string;
  };
  capabilities: {
    eyebrow: string;
    title: string;
    subtitle: string;
    filterAll: string;
    filterLanguages: string;
    filterFrameworks: string;
    filterDatabases: string;
    filterTools: string;
    filterAi: string;
    dockTitle: string;
    whereAppliedLabel: string;
    projectSingular: string;
    projectPlural: string;
    clearFilter: string;
    filterByProjectAria: string;
    categoriesTablistAria: string;
    matchedSkillsAria: string;
  };
  education: {
    eyebrow: string;
    title: string;
    subtitle: string;
    degreeTitle: string;
    courseworkTitle: string;
    languagesTitle: string;
    statusLabel: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    posterHeadlineLine1: string;
    posterHeadlineLine2: string;
    copyEmail: string;
    emailCopied: string;
    copyEmailToastPrefix: string;
    copyEmailToastSuffix: string;
    downloadCv: string;
    downloadCvHint: string;
    saigonTime: string;
    networkTitle: string;
    backToTop: string;
    colophon: string;
  };
  mobileDock: {
    dockAriaLabel: string;
    openSheetLabel: string;
    closeSheetLabel: string;
    sheetTitle: string;
    quickActionsTitle: string;
    downloadCv: string;
    contact: string;
    shareLink: string;
    shareCopied: string;
    shareToast: string;
    languageLabel: string;
    toggleLangAria: string;
    backToTopAria: string;
  };
}

export const translations: Record<Locale, Translations> = {
  en: {
    nav: {
      summary: 'Summary',
      experience: 'Experience',
      works: 'Projects',
      skills: 'Capabilities',
      education: 'Education',
      contact: 'Contact',
    },
    header: {
      role: 'Software Engineer',
      contactBtn: 'Contact',
      shareTooltip: 'Copy portfolio link',
      shareCopied: 'Link copied',
      langTooltip: 'Chuyển sang Tiếng Việt',
    },
    hero: {
      eyebrow: 'Summary',
      roleHeadline: 'Software Engineer & FinTech Automation',
      readStoryLabel: 'Background',
      bioLeadPrefix: 'Computer Science engineer graduating Dec 2026 specializing in',
      bioLeadHighlight1: 'full-stack systems',
      bioLeadHighlight2: 'automated financial pipelines',
      bioLeadAnd: 'and',
      bioLeadHighlight3: 'high-concurrency RESTful backends',
      bioLeadSuffix: 'Experienced with Java, Python, TypeScript, Spring Boot, FastAPI, and React.',
      copyEmailTitle: 'Copy email address',
      copyEmailToastPrefix: 'Copied',
      copyEmailToastSuffix: 'to clipboard',
      downloadCv: 'Download CV',
      downloadCvHint: 'Open or download CV (PDF)',
      viewWork: 'Work Experience',
      contactMe: 'Get in Touch',
      metricsCaption: 'Engineering Impact',
      metricsAriaLabel: 'Key metrics',
    },
    experience: {
      eyebrow: 'Work History',
      title: 'BW Industrial Dev JSC',
      subtitle: 'Financial AI Automation & Reconciliation Pipeline',
      companyBadge: 'Production System',
      liveAppBtn: 'Open Live App',
      pipelineTitle: '5-Stage Reconciliation Pipeline',
      pipelineSubtitle: 'Automated Statement Extraction & Ledger Matching',
      deliverablesTitle: 'Key Deliverables',
      techStackTitle: 'Core Stack',
      automationEyebrow: 'Power Automate Workflows',
      automationSubtitle: 'Business Process Automations at BW Industrial',
    },
    works: {
      eyebrow: 'Projects',
      title: 'Featured Projects',
      subtitle:
        'Three full-stack production systems built for transaction integrity, clear architecture, and measurable outcomes.',
      sourceCodeBtn: 'Source Code',
      liveDemoBtn: 'Live Site',
      viewGallery: 'Gallery',
      architectureTitle: 'Architecture Highlights',
      specsTitle: 'Technical Stack',
      uiConceptBadge: 'UI concept',
      laptopMockup: {
        windowTitle: 'saigon-savory · django-rest-api',
        consoleTitle: 'Saigon Savory System',
        apiSummary: 'Django REST · 26 APIs',
        stackLabel: 'Python · Django · MySQL',
        modulePortalsTitle: 'Customer & Kitchen Portals',
        modulePortalsDetail: 'React Native · Expo',
        modulePaymentsTitle: 'MoMo & Stripe Webhooks',
        modulePaymentsDetail: 'Signed Webhook Verification',
        moduleChatTitle: 'Firebase Real-time Chat',
        moduleChatDetail: 'Customer ↔ Kitchen',
        moduleAnalyticsTitle: '90-Day Revenue Analytics',
        moduleAnalyticsDetail: 'Django ORM · MySQL',
      },
      dividerAriaPrefix: 'Divider to project',
      laptopSelectorLabel: 'Laptop · System',
      tabletSelectorLabel: 'Tablet · Menu',
      phoneSelectorLabel: 'Phone · App',
      laptopAriaLabel: 'Saigon Savory System Architecture Preview (Laptop)',
      tabletAriaLabel: 'Digital Menu & Table Booking (Tablet)',
      phoneAriaLabel: 'Customer Mobile App (Smartphone)',
      openFullscreenPreview: 'Open full-screen preview',
      tabletBadgeLabel: 'Tablet · Digital Menu',
      phoneBadgeLabel: 'Phone · Order App',
      tapToZoom: 'Tap to zoom',
      prevScreenshot: 'Previous screenshot',
      nextScreenshot: 'Next screenshot',
    },
    capabilities: {
      eyebrow: 'Capabilities',
      title: 'Technical Matrix',
      subtitle: '',
      filterAll: 'All',
      filterLanguages: 'Languages',
      filterFrameworks: 'Frameworks & Platforms',
      filterDatabases: 'Databases',
      filterTools: 'Tools & DevOps',
      filterAi: 'AI-Assisted Engineering',
      dockTitle: 'Production Context',
      whereAppliedLabel: 'Applied In',
      projectSingular: 'project',
      projectPlural: 'projects',
      clearFilter: 'Reset',
      filterByProjectAria: 'Filter skills by project',
      categoriesTablistAria: 'Skill categories',
      matchedSkillsAria: 'matched skills',
    },
    education: {
      eyebrow: 'Education',
      title: 'Academic Foundation',
      subtitle: '',
      degreeTitle: 'Computer Science Curriculum',
      courseworkTitle: 'Core Coursework',
      languagesTitle: 'Languages',
      statusLabel: 'Status',
    },
    contact: {
      eyebrow: 'Contact',
      title: 'Start a Conversation',
      subtitle: '',
      posterHeadlineLine1: 'READY TO ARCHITECT',
      posterHeadlineLine2: "WHAT'S NEXT.",
      copyEmail: 'Copy Email',
      emailCopied: 'Copied ✓',
      copyEmailToastPrefix: 'Copied',
      copyEmailToastSuffix: 'to clipboard',
      downloadCv: 'Download CV',
      downloadCvHint: 'Open or download CV (PDF)',
      saigonTime: 'Ho Chi Minh City',
      networkTitle: 'Direct Channels',
      backToTop: 'Back to top',
      colophon:
        'Built with Next.js 16, React 19, Motion, and Lenis · Deployed via GitHub Pages.',
    },
    mobileDock: {
      dockAriaLabel: 'Mobile quick navigation',
      openSheetLabel: 'Open chapter navigation and quick actions',
      closeSheetLabel: 'Close navigation sheet',
      sheetTitle: 'Chapters · 01–06',
      quickActionsTitle: 'Quick Actions',
      downloadCv: 'Download CV',
      contact: 'Contact',
      shareLink: 'Share link',
      shareCopied: 'Copied',
      shareToast: 'Copied portfolio link to clipboard',
      languageLabel: 'Language',
      toggleLangAria: 'Switch language',
      backToTopAria: 'Scroll to top',
    },
  },
  vi: {
    nav: {
      summary: 'Tổng quan',
      experience: 'Kinh nghiệm',
      works: 'Dự án',
      skills: 'Năng lực',
      education: 'Học vấn',
      contact: 'Liên hệ',
    },
    header: {
      role: 'Kỹ sư Phần mềm',
      contactBtn: 'Liên hệ',
      shareTooltip: 'Sao chép liên kết',
      shareCopied: 'Đã sao chép',
      langTooltip: 'Switch to English',
    },
    hero: {
      eyebrow: 'Tổng quan',
      roleHeadline: 'Kỹ sư Phần mềm & Tự động hóa FinTech',
      readStoryLabel: 'Tiểu sử',
      bioLeadPrefix: 'Kỹ sư Khoa học Máy tính tốt nghiệp 12/2026 chuyên sâu về',
      bioLeadHighlight1: 'hệ thống full-stack',
      bioLeadHighlight2: 'đường ống tự động hóa tài chính',
      bioLeadAnd: 'và',
      bioLeadHighlight3: 'backend RESTful chịu tải cao',
      bioLeadSuffix: 'Thành thạo Java, Python, TypeScript, Spring Boot, FastAPI và React.',
      copyEmailTitle: 'Sao chép email',
      copyEmailToastPrefix: 'Đã sao chép',
      copyEmailToastSuffix: 'vào bộ nhớ tạm',
      downloadCv: 'Tải CV (PDF)',
      downloadCvHint: 'Mở hoặc tải xuống CV (PDF)',
      viewWork: 'Kinh nghiệm làm việc',
      contactMe: 'Trao đổi trực tiếp',
      metricsCaption: 'Chỉ số Kỹ thuật',
      metricsAriaLabel: 'Chỉ số chính',
    },
    experience: {
      eyebrow: 'Kinh nghiệm',
      title: 'Công ty CP Phát triển Công nghiệp BW',
      subtitle: 'Hệ thống Tự động hóa Tài chính & Đối soát Dòng tiền',
      companyBadge: 'Triển khai Production',
      liveAppBtn: 'Mở Ứng dụng Thực tế',
      pipelineTitle: 'Đường ống Đối soát 5 Giai đoạn',
      pipelineSubtitle: 'Bóc tách Sao kê & Khớp Sổ cái Tự động',
      deliverablesTitle: 'Hạng mục Triển khai',
      techStackTitle: 'Công nghệ Ứng dụng',
      automationEyebrow: 'Quy trình Power Automate',
      automationSubtitle: 'Tự động hóa quy trình nghiệp vụ tại BW Industrial',
    },
    works: {
      eyebrow: 'Dự án',
      title: 'Dự án Tiêu biểu',
      subtitle:
        'Ba hệ thống full-stack hoàn chỉnh chú trọng tính toàn vẹn giao dịch, kiến trúc rõ ràng và số liệu thực tế.',
      sourceCodeBtn: 'Mã nguồn',
      liveDemoBtn: 'Trang Live',
      viewGallery: 'Xem ảnh',
      architectureTitle: 'Điểm nhấn Kiến trúc',
      specsTitle: 'Thông số Kỹ thuật',
      uiConceptBadge: 'Mô phỏng UI',
      laptopMockup: {
        windowTitle: 'saigon-savory · django-rest-api',
        consoleTitle: 'Hệ thống Saigon Savory',
        apiSummary: 'Django REST · 26 APIs',
        stackLabel: 'Python · Django · MySQL',
        modulePortalsTitle: 'Cổng Khách hàng & Bếp',
        modulePortalsDetail: 'React Native · Expo',
        modulePaymentsTitle: 'Webhook MoMo & Stripe',
        modulePaymentsDetail: 'Signed Webhook Verification',
        moduleChatTitle: 'Chat thời gian thực Firebase',
        moduleChatDetail: 'Khách hàng ↔ Bếp',
        moduleAnalyticsTitle: 'Thống kê doanh thu 90 ngày',
        moduleAnalyticsDetail: 'Django ORM · MySQL',
      },
      dividerAriaPrefix: 'Ngăn cách tới dự án',
      laptopSelectorLabel: 'Laptop · Hệ thống',
      tabletSelectorLabel: 'Tablet · Thực đơn',
      phoneSelectorLabel: 'Điện thoại · App',
      laptopAriaLabel: 'Xem trước Kiến trúc Hệ thống Saigon Savory (Laptop)',
      tabletAriaLabel: 'Thực đơn số & Đặt bàn (Tablet)',
      phoneAriaLabel: 'Ứng dụng Khách hàng (Điện thoại)',
      openFullscreenPreview: 'Phóng to ảnh màn hình',
      tabletBadgeLabel: 'Tablet · Thực đơn số',
      phoneBadgeLabel: 'Phone · Đặt món',
      tapToZoom: 'Chạm để phóng to',
      prevScreenshot: 'Ảnh trước',
      nextScreenshot: 'Ảnh tiếp theo',
    },
    capabilities: {
      eyebrow: 'Năng lực',
      title: 'Ma trận Công nghệ',
      subtitle: '',
      filterAll: 'Tất cả',
      filterLanguages: 'Ngôn ngữ',
      filterFrameworks: 'Frameworks & Nền tảng',
      filterDatabases: 'Cơ sở Dữ liệu',
      filterTools: 'Công cụ & DevOps',
      filterAi: 'Kỹ thuật Hỗ trợ AI',
      dockTitle: 'Ngữ cảnh Ứng dụng',
      whereAppliedLabel: 'Đã áp dụng tại',
      projectSingular: 'dự án',
      projectPlural: 'dự án',
      clearFilter: 'Đặt lại',
      filterByProjectAria: 'Lọc kỹ năng theo dự án',
      categoriesTablistAria: 'Nhóm kỹ năng',
      matchedSkillsAria: 'kỹ năng phù hợp',
    },
    education: {
      eyebrow: 'Học vấn',
      title: 'Nền tảng Học vấn',
      subtitle: '',
      degreeTitle: 'Chương trình Khoa học Máy tính',
      courseworkTitle: 'Môn học Trọng tâm',
      languagesTitle: 'Ngoại ngữ',
      statusLabel: 'Tình trạng',
    },
    contact: {
      eyebrow: 'Liên hệ',
      title: 'Kết nối Trực tiếp',
      subtitle: '',
      posterHeadlineLine1: 'SẴN SÀNG KIẾN TẠO',
      posterHeadlineLine2: 'ĐỘT PHÁ MỚI.',
      copyEmail: 'Sao chép Email',
      emailCopied: 'Đã sao chép ✓',
      copyEmailToastPrefix: 'Đã sao chép',
      copyEmailToastSuffix: 'vào bộ nhớ tạm',
      downloadCv: 'Tải CV (PDF)',
      downloadCvHint: 'Mở hoặc tải xuống CV (PDF)',
      saigonTime: 'TP. Hồ Chí Minh',
      networkTitle: 'Kênh Liên hệ',
      backToTop: 'Lên đầu trang',
      colophon:
        'Xây dựng với Next.js 16, React 19, Motion và Lenis · Triển khai trên GitHub Pages.',
    },
    mobileDock: {
      dockAriaLabel: 'Điều hướng nhanh trên di động',
      openSheetLabel: 'Mở danh sách chương và tác vụ nhanh',
      closeSheetLabel: 'Đóng bảng điều hướng',
      sheetTitle: 'Mục lục · 01–06',
      quickActionsTitle: 'Tác vụ nhanh',
      downloadCv: 'Tải CV (PDF)',
      contact: 'Liên hệ',
      shareLink: 'Chia sẻ liên kết',
      shareCopied: 'Đã sao chép',
      shareToast: 'Đã sao chép liên kết hồ sơ vào bộ nhớ tạm',
      languageLabel: 'Ngôn ngữ',
      toggleLangAria: 'Chuyển đổi ngôn ngữ',
      backToTopAria: 'Cuộn lên đầu trang',
    },
  },
};
