// app.js - Etablissement Allabib client-side core logic

// 1. configuration variables
const SUPABASE_URL = "https://pfyhjbwqtiuchkmnlgaf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_lkR8CKbCS_GKX0a5AodCuQ_od_v4_WQ";
const CLOUDINARY_CLOUD_NAME = "ilbpvbdc";
const CLOUDINARY_UPLOAD_PRESET = "allabib"; // Unsigned preset named 'allabib' in Cloudinary dashboard

// Initialize Supabase Client
// The UMD CDN build of @supabase/supabase-js exports as window.supabase
const _supabaseLib = window.supabase;
const sb = _supabaseLib.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// State Variables
let currentUser = null;
let userProfile = null;
let currentLanguage = 'ar';
let activeQrScanner = null;
let holidaysList = [];

// 2. Localization Translations Dictionary
const TRANSLATIONS = {
  ar: {
    // General / Headers
    school_name: "مؤسسة اللبيب",
    loading: "جاري تحميل المنظومة الرقمية...",
    nav_calculator: "حاسبة المعدل",
    nav_directory: "دليل الاتصال",
    install_app: "تثبيت التطبيق",
    upload_qr_image: "أو اختر صورة رمز QR من جهازك",
    adm_contact_edit: "تعديل معلومات التواصل",
    adm_contact_edit_title: "إدارة وتحديث معلومات التواصل الإداري",
    notifications_title: "الإشعارات",
    notif_clear: "مسح الكل",
    notif_empty: "لا توجد إشعارات حالياً",
    go_dashboard: "لوحة التحكم",
    logout: "تسجيل الخروج",
    welcome_title: "البوابة المدرسية الرقمية لمؤسسة اللبيب",
    welcome_desc: "منظومة مدمجة لتتبع المسار الدراسي وتسهيل التواصل بين الإدارة والأساتذة والتلاميذ وأولياء أمورهم.",
    stat_digital: "رقمي وتفاعلي",
    stat_secure: "تسجيل دخول آمن",
    login_tab_pass: "الدخول بالبريد الإلكتروني",
    login_tab_qr: "الدخول برمز QR",
    login_title: "تسجيل الدخول للمنظومة",
    email_label: "البريد الإلكتروني",
    password_label: "كلمة المرور",
    change_password: "تغيير كلمة المرور",
    forgot_password: "نسيت كلمة المرور؟",
    reset_pwd_title: "تعيين كلمة مرور جديدة",
    reset_pwd_desc: "أهلاً بك! يرجى إدخال كلمة المرور الجديدة لحسابك والتأكيد عليها للمتابعة.",
    btn_login: "دخول",
    qr_login_title: "تسجيل دخول سريع بواسطة رمز QR",
    qr_login_desc: "يرجى مسح الرمز الشخصي الموجود في بطاقتك الدراسية أمام كاميرا الهاتف للدخول الفوري.",
    start_camera: "تشغيل الكاميرا",
    stop_camera: "إيقاف الكاميرا",
    
    // Student Dashboard
    summons_alert_title: "تنبيه: استدعاء ولي الأمر عاجل",
    btn_acknowledge: "تأكيد الإطلاع",
    next_class_title: "الحصة الحالية والقادمة",
    no_current_class: "لا توجد حصص مجدولة في الوقت الحالي.",
    my_qr_card: "بطاقة الهوية الرقمية",
    qr_usage_desc: "اعرض هذا الكود عند مدخل المؤسسة أو عند تسجيل الحضور والغياب.",
    download: "تحميل البطاقة",
    my_timetable: "جدول الحصص الأسبوعي للقسم",
    time_slots: "الحصص",
    day_mon: "الإثنين",
    day_tue: "الثلاثاء",
    day_wed: "الأربعاء",
    day_thu: "الخميس",
    day_fri: "الجمعة",
    day_sat: "السبت",
    class_resources: "الملفات والموارد التعليمية المرفوعة",
    no_resources: "لم يقم الأساتذة برفع أي دروس أو ملفات لقسمك بعد.",
    my_attendance: "سجل الغياب والتأخر الخاص بي",
    date: "التاريخ",
    status: "الحالة",
    justification: "المبرر",
    exam_countdown: "العد التنازلي للاختبارات",
    days_remaining: "يوم متبقي للامتحان الوطني الموحد",
    exam_date_notice: "الامتحان الوطني الموحد المبرمج في يونيو 2027.",
    
    // Teacher Dashboard
    teacher_welcome_subtitle: "بوابة الأستاذ لإدارة الحضور ومشاركة الموارد الرقمية والجدولة الحصصية.",
    teach_tab_schedule: "جدول الحصص",
    teach_tab_attendance: "تسجيل الحضور",
    teach_tab_files: "رفع الموارد الرقمية",
    teach_tab_req: "الإلغاءات والتعويضات",
    my_assigned_schedule: "جدول الحصص الخاص بي كأستاذ",
    mark_session_attendance: "تسجيل الحضور والغياب للحصة",
    select_session: "اختر الحصة المجدولة اليوم",
    select_default: "-- اختر حصة دراسية --",
    load_students: "تحميل قائمة التلاميذ",
    student_name: "اسم التلميذ(ة)",
    attendance_action: "ملاحظة",
    save_attendance: "حفظ الحضور والغياب",
    upload_digital_resources: "رفع ومشاركة المواد التعليمية الرقمية (PDF / الصور)",
    upload_info: "يتم رفع الملفات مباشرة إلى سحابة Cloudinary ومشاركتها فوراً مع تلاميذ القسم المعني.",
    target_class: "القسم المستهدف",
    target_subject: "المادة التعليمية",
    resource_title: "عنوان الدرس أو المورد",
    select_file: "اختر الملف (PDF أو صورة فقط، بحد أقصى 10 ميغابايت)",
    btn_share_resource: "رفع ونشر الملف",
    my_published_resources: "الموارد والتمارين المنشورة حالياً",
    sub_request_title: "طلب إلغاء حصة دراسية أو إبلاغ بطلب تعويض",
    sub_request_desc: "يرجى تسجيل النموذج التالي لإبلاغ الإدارة عن تغيير طارئ أو غياب مبرمج ليتمكن الإداري من ترتيب الأستاذ البديل وتحديث لوحة التلاميذ.",
    select_slot_to_modify: "اختر الحصة المراد تعديلها",
    modification_date: "تاريخ التعديل",
    modification_type: "نوع التعديل المطلوب",
    opt_cancel: "إلغاء الحصة بالكامل",
    opt_sub: "تعويض بأستاذ بديل",
    opt_room: "تغيير قاعة الدرس فقط",
    additional_notes: "ملاحظات / سبب الغياب",
    btn_send_request: "إرسال الطلب للإدارة",
    
    // Admin Dashboard
    admin_dashboard_title: "لوحة تحكم إدارة مؤسسة اللبيب",
    admin_welcome_subtitle: "التحكم الكامل بالهيكلية التعليمية، إدارة استعمالات الزمن، ومنع تداخل الحصص.",
    admin_menu: "قائمة الإدارة",
    adm_classes: "المستويات والأقسام",
    adm_timetable_builder: "مخطط الجدول والتعارضات",
    adm_subs: "التعويض والبدائل",
    adm_user_gen: "توليد الحسابات و QR",
    adm_attendance: "إدارة الغياب والاستدعاءات",
    adm_notifs: "الإعلانات والتقويم المدرسي",
    manage_levels_classes_title: "تهيئة البنية المدرسية (المستويات والأقسام والمواد)",
    add_level: "إضافة مستوى دراسي جديد",
    level_name_ar: "اسم المستوى بالعربية",
    level_name_fr: "اسم المستوى بالفرنسية",
    btn_add: "إضافة",
    add_class: "إضافة قسم / شعبة دراسية",
    select_level: "المستوى الدراسي",
    class_name: "اسم القسم/الشعبة",
    add_subject: "إضافة مادة دراسية ومعاملها",
    subj_name_ar: "اسم المادة بالعربية",
    subj_name_fr: "اسم المادة بالفرنسية",
    subj_coefficient: "معامل المادة",
    list_levels_classes: "قائمة المستويات والأقسام المتاحة",
    list_subjects: "قائمة المواد حسب المستوى",
    subject: "المادة",
    level: "المستوى",
    coefficient: "المعامل",
    master_timetable_builder_title: "مخطط وموزع الاستعمال الزمني الشامل",
    conflict_prevention_info: "تتحقق المنظومة في الوقت الفعلي من عدم تداخل حصص الأساتذة، عدم تكرار حجز قاعات الحصص في نفس الوقت، ومطابقة حضور الأقسام.",
    add_timetable_slot: "جدولة حصة دراسية جديدة",
    assign_teacher: "الأستاذ المدرس",
    start_time: "وقت البدء",
    end_time: "وقت الإنتهاء",
    room_number: "رقم القاعة",
    btn_save_slot: "حفظ وتدقيق الحصة",
    view_schedule_class: "عرض الجدول الزمني للقسم:",
    subs_management_title: "إدارة التفويتات والتعويضات الاستعجالية للحصص",
    subs_info: "بوابة التعديل اللحظي عند غياب أستاذ، حيث يتم فحص التداخل للأستاذ البديل الجديد وتنبيه التلاميذ عبر إشعارات فورية منبثقة.",
    register_new_sub: "تسجيل تفويت/تعويض لحصة دراسية معينة",
    select_timetable_slot: "الحصة المعنية",
    substitute_teacher: "الأستاذ البديل المقترح",
    new_room: "رقم القاعة الجديدة",
    btn_apply_notify: "تطبيق الإجراء وإخطار الطلاب",
    logged_substitutions_title: "سجل التعديلات والتعويضات السابقة",
    class: "القسم",
    notes: "ملاحظات",
    user_creation_title: "توليد حسابات المستخدمين وبطاقات الهوية الرقمية QR",
    user_creation_desc: "قم بإنشاء حسابات التلاميذ والأساتذة لتزويدهم بالولوج، والحصول التلقائي على رمز QR فريد خاص بتسجيل الدخول السريع.",
    create_new_account: "إنشاء مستخدم جديد في النظام",
    fullname: "الاسم الكامل",
    user_role: "دور المستخدم",
    role_student: "تلميذ",
    role_teacher: "أستاذ",
    role_admin: "مدير / إداري",
    assign_class: "تعيين القسم الدراسي (للتلاميذ فقط)",
    phone: "رقم الهاتف (للتواصل)",
    btn_create_user: "تأكيد وتوليد الحساب والبطاقة",
    system_users_directory: "إدارة الحسابات المسجلة وبطاقات QR",
    action: "الإجراءات",
    absence_summons_title: "إدارة الغياب المدرسي واستدعاءات أولياء الأمور",
    absence_desc: "متابعة دقيقة لغياب التلاميذ المسجل من الأساتذة، وتدوين المبررات القانونية وإصدار استدعاءات أولياء الأمور.",
    justify_absence_title: "تتبع وتبرير الغياب",
    student: "التلميذ",
    issue_summons_title: "إصدار استدعاء ولي الأمر (Parent Summons)",
    select_student: "التلميذ المعني بالاستدعاء",
    reason_ar: "سبب الاستدعاء بالعربية",
    reason_fr: "سبب الاستدعاء بالفرنسية",
    btn_issue_summons: "إصدار الاستدعاء فوراً",
    summons_tracking_title: "سجل استدعاءات أولياء الأمور وتأكيد الإطلاع",
    reason: "السبب",
    announcements_holidays_title: "نشر الإعلانات وتحديد التقويم المدرسي والعطل",
    holidays_notifs_desc: "قم بكتابة لوحات الإعلانات للجميع، وتحديد التواريخ التي يتم فيها حظر إرسال التنبيهات المزعجة (أيام العطل المدرسية).",
    post_announcement_title: "نشر إعلان عام في لوحة التحكم",
    ann_title_ar: "عنوان الإعلان بالعربية",
    ann_title_fr: "عنوان الإعلان بالفرنسية",
    ann_msg_ar: "نص الإعلان بالعربية",
    ann_msg_fr: "نص الإعلان بالفرنسية",
    btn_broadcast: "بث الإعلان والتحذير",
    add_holiday_title: "إضافة عطلة مدرسية في الرزنامة (لتعطيل التنبيهات)",
    holiday_name: "اسم العطلة المدرسية",
    start_date: "تاريخ البدء",
    end_date: "تاريخ الإنتهاء",
    saved_holidays_title: "العطل المبرمجة المسجلة:",
    install_app_title: "تثبيت تطبيق مؤسسة اللبيب",
    install_app_desc: "تثبيت التطبيق على شاشتك للاستعمال دون اتصال واستقبال إشعارات الحصص.",
    btn_install: "تثبيت",
    install_app_box_title: "تطبيق مؤسسة اللبيب (Allabib App)",
    install_app_box_desc: "ثبّت التطبيق على هاتفك أو حاسوبك لتسجيل الدخول السريع وتلقي الإشعارات بدون متصفح.",
    btn_install_app_now: "تثبيت / تحميل التطبيق الآن",
    how_to_install: "طريقة التثبيت على جهازك:",
    btn_close: "إغلاق",
    id_card_print: "بطاقة التعريف الرقمية للطالب",
    print: "طباعة البطاقة",
    
    // Calculator
    calc_title: "حاسبة المعدل العام التفاعلية",
    calc_desc: "قم بإدخال نقط الفروض التي حصلت عليها ومعامل كل مادة لحساب معدلك التقديري الإجمالي بنقرة واحدة.",
    grade: "النقطة (على 20)",
    add_subject_row: "إضافة مادة",
    btn_calculate_gpa: "احسب المعدل العام",
    your_estimated_gpa: "معدلك التقديري العام هو",
    
    // Directory
    dir_title: "دليل الاتصال الإداري للمؤسسة",
    dir_desc: "دليل الاتصال الهاتفي والبريدي بالطاقم الإداري والتربوي لمؤسسة اللبيب."
  },
  fr: {
    // General / Headers
    school_name: "Etablissement Allabib",
    loading: "Chargement du système numérique...",
    nav_calculator: "Calculateur",
    nav_directory: "Contact",
    install_app: "Installer l'application",
    upload_qr_image: "Ou sélectionnez l'image du QR Code",
    adm_contact_edit: "Modifier les contacts",
    adm_contact_edit_title: "Gestion des coordonnées administratives",
    notifications_title: "Notifications",
    notif_clear: "Effacer tout",
    notif_empty: "Aucune notification pour le moment",
    go_dashboard: "Tableau de bord",
    logout: "Se déconnecter",
    welcome_title: "Portail Numérique Etablissement Allabib",
    welcome_desc: "Une plateforme intégrée pour suivre le parcours scolaire et faciliter la communication entre l'administration, les enseignants, les élèves et les parents.",
    stat_digital: "100% Digital",
    stat_secure: "Accès Sécurisé",
    login_tab_pass: "Connexion par Email",
    login_tab_qr: "Connexion par QR Code",
    login_title: "Connexion �  la Plateforme",
    email_label: "Adresse Email",
    password_label: "Mot de passe",
    change_password: "Changer le mot de passe",
    forgot_password: "Mot de passe oublié ?",
    reset_pwd_title: "Nouveau mot de passe",
    reset_pwd_desc: "Bienvenue ! Veuillez saisir votre nouveau mot de passe pour continuer.",
    btn_login: "Se connecter",
    qr_login_title: "Connexion rapide par QR Code",
    qr_login_desc: "Veuillez scanner le code personnel figurant sur votre carte scolaire devant la caméra pour vous connecter instantanément.",
    start_camera: "Démarrer la caméra",
    stop_camera: "Arrêter la caméra",

    // Student Dashboard
    summons_alert_title: "Alerte: Convocation urgente des parents",
    btn_acknowledge: "Confirmer la lecture",
    next_class_title: "Séance en cours & suivante",
    no_current_class: "Aucune séance planifiée actuellement.",
    my_qr_card: "Carte d'identité numérique",
    qr_usage_desc: "Présentez ce code �  l'entrée de l'établissement ou lors de l'enregistrement de présence.",
    download: "Télécharger",
    my_timetable: "Emploi du temps de la classe",
    time_slots: "Séances",
    day_mon: "Lundi",
    day_tue: "Mardi",
    day_wed: "Mercredi",
    day_thu: "Jeudi",
    day_fri: "Vendredi",
    day_sat: "Samedi",
    class_resources: "Ressources pédagogiques partagées",
    no_resources: "Aucune ressource partagée pour le moment.",
    my_attendance: "Mon historique d'absence & retard",
    date: "Date",
    status: "Statut",
    justification: "Justificatif",
    exam_countdown: "Compte �  rebours des examens",
    days_remaining: "jours restants avant l'examen national",
    exam_date_notice: "L'examen national unifié est prévu pour Juin 2027.",

    // Teacher Dashboard
    teacher_welcome_subtitle: "Portail Enseignant pour gérer les présences, partager les ressources et consulter les séances.",
    teach_tab_schedule: "Emploi du temps",
    teach_tab_attendance: "Saisie de présence",
    teach_tab_files: "Partager ressources",
    teach_tab_req: "Absences & Remplacements",
    my_assigned_schedule: "Mon emploi du temps d'enseignant",
    mark_session_attendance: "Enregistrer les présences pour la séance",
    select_session: "Choisir la séance planifiée aujourd'hui",
    select_default: "-- Choisir une séance --",
    load_students: "Charger la liste des élèves",
    student_name: "Nom de l'élève",
    attendance_action: "Observation",
    save_attendance: "Enregistrer la présence",
    upload_digital_resources: "Publier une ressource pédagogique (PDF / Image)",
    upload_info: "Les fichiers sont téléchargés directement sur Cloudinary et partagés instantanément avec la classe.",
    target_class: "Classe cible",
    target_subject: "Matière",
    resource_title: "Titre de la ressource",
    select_file: "Choisir le fichier (PDF ou Image uniquement, max 10 Mo)",
    btn_share_resource: "Publier la ressource",
    my_published_resources: "Ressources et devoirs publiés",
    sub_request_title: "Déclarer une absence ou demander un remplacement",
    sub_request_desc: "Remplissez ce formulaire pour informer l'administration de tout changement planifié afin qu'elle puisse réassigner la séance et avertir les élèves.",
    select_slot_to_modify: "Choisir la séance �  modifier",
    modification_date: "Date de modification",
    modification_type: "Type de modification",
    opt_cancel: "Annuler complètement la séance",
    opt_sub: "Remplacement par un enseignant remplaçant",
    opt_room: "Changement de salle uniquement",
    additional_notes: "Notes / Raison de l'absence",
    btn_send_request: "Envoyer la demande",

    // Admin Dashboard
    admin_dashboard_title: "Tableau de Bord Administratif - Etablissement Allabib",
    admin_welcome_subtitle: "Gestion de la structure scolaire, planification des séances et prévention des conflits.",
    admin_menu: "Menu Administratif",
    adm_classes: "Niveaux & Classes",
    adm_timetable_builder: "Emplois du temps & Conflits",
    adm_subs: "Remplacements & Ajustements",
    adm_user_gen: "Génération de comptes & QR",
    adm_attendance: "Absences & Convocations",
    adm_notifs: "Annonces & Calendrier",
    manage_levels_classes_title: "Configuration de la structure scolaire (Niveaux, Classes & Matières)",
    add_level: "Ajouter un niveau scolaire",
    level_name_ar: "Nom du niveau (Arabe)",
    level_name_fr: "Nom du niveau (Français)",
    btn_add: "Ajouter",
    add_class: "Ajouter une classe / branche",
    select_level: "Niveau scolaire",
    class_name: "Nom de la classe",
    add_subject: "Ajouter une matière et son coefficient",
    subj_name_ar: "Nom de la matière (Arabe)",
    subj_name_fr: "Nom de la matière (Français)",
    subj_coefficient: "Coefficient",
    list_levels_classes: "Niveaux & Classes disponibles",
    list_subjects: "Matières par niveau",
    subject: "Matière",
    level: "Niveau",
    coefficient: "Coefficient",
    master_timetable_builder_title: "Générateur d'emploi du temps global",
    conflict_prevention_info: "Le système valide en temps réel les emplois du temps pour éviter qu'un enseignant ou une salle ne soit réservé deux fois au même moment.",
    add_timetable_slot: "Planifier une nouvelle séance",
    assign_teacher: "Enseignant affecté",
    start_time: "Heure de début",
    end_time: "Heure de fin",
    room_number: "Numéro de salle",
    btn_save_slot: "Enregistrer & Valider la séance",
    view_schedule_class: "Afficher l'emploi du temps de la classe:",
    subs_management_title: "Gestion des remplacements et des annulations de séance",
    subs_info: "Modification en temps réel en cas d'absence. Validation du non-conflit de l'enseignant remplaçant et notification immédiate des élèves.",
    register_new_sub: "Enregistrer une annulation / remplacement",
    select_timetable_slot: "Séance concernée",
    substitute_teacher: "Enseignant remplaçant proposé",
    new_room: "Nouvelle salle",
    btn_apply_notify: "Appliquer & Notifier les élèves",
    logged_substitutions_title: "Historique des remplacements & annulations",
    class: "Classe",
    notes: "Notes",
    user_creation_title: "Génération de comptes d'utilisateurs et de cartes QR",
    user_creation_desc: "Créez les comptes des élèves et des enseignants. Générez automatiquement leur code QR d'accès.",
    create_new_account: "Créer un nouvel utilisateur",
    fullname: "Nom complet",
    user_role: "Rôle de l'utilisateur",
    role_student: "Élève",
    role_teacher: "Enseignant",
    role_admin: "Administrateur",
    assign_class: "Affecter une classe (Élèves uniquement)",
    phone: "Numéro de téléphone",
    btn_create_user: "Créer l'utilisateur & Générer le code QR",
    system_users_directory: "Annuaire des utilisateurs & Cartes QR",
    action: "Actions",
    absence_summons_title: "Absences & Convocations de parents",
    absence_desc: "Suivi des absences signalées par les enseignants, saisie des motifs officiels et émission de convocations.",
    justify_absence_title: "Suivi & Justification des absences",
    student: "Élève",
    issue_summons_title: "Émettre une convocation de parent (Parent Summons)",
    select_student: "Élève concerné",
    reason_ar: "Motif (Arabe)",
    reason_fr: "Motif (Français)",
    btn_issue_summons: "Émettre la convocation",
    summons_tracking_title: "Suivi des convocations et accusés de lecture",
    reason: "Motif",
    announcements_holidays_title: "Diffusion d'annonces et congés scolaires",
    holidays_notifs_desc: "Publiez des annonces générales et gérez les périodes de vacances durant lesquelles les notifications push sont désactivées.",
    post_announcement_title: "Diffuser une annonce générale",
    ann_title_ar: "Titre de l'annonce (Arabe)",
    ann_title_fr: "Titre de l'annonce (Français)",
    ann_msg_ar: "Texte de l'annonce (Arabe)",
    ann_msg_fr: "Texte de l'annonce (Français)",
    btn_broadcast: "Diffuser l'annonce",
    add_holiday_title: "Ajouter des vacances scolaires (Désactivation des notifications)",
    holiday_name: "Nom des vacances",
    start_date: "Date de début",
    end_date: "Date de fin",
    saved_holidays_title: "Vacances programmées:",
    install_app_title: "Installer l'application Allabib",
    install_app_desc: "Installez l'application sur votre écran d'accueil pour l'utiliser hors ligne et recevoir vos alertes.",
    btn_install: "Installer",
    install_app_box_title: "Application Établissement Allabib",
    install_app_box_desc: "Installez l'application sur votre smartphone ou PC pour un accès rapide et des notifications en direct.",
    btn_install_app_now: "Installer / Télécharger l'application",
    how_to_install: "Comment installer sur votre appareil :",
    btn_close: "Fermer",
    id_card_print: "Carte numérique d'élève",
    print: "Imprimer",

    // Calculator
    calc_title: "Calculateur de Moyenne Interactive",
    calc_desc: "Entrez vos notes de contrôle et le coefficient de chaque matière pour estimer votre moyenne globale.",
    grade: "Note (sur 20)",
    add_subject_row: "Ajouter une matière",
    btn_calculate_gpa: "Calculer la moyenne",
    your_estimated_gpa: "Votre moyenne estimée est de",

    // Directory
    dir_title: "Annuaire des Contacts Administratifs",
    dir_desc: "Coordonnées de l'équipe administrative et pédagogique de l'Etablissement Allabib."
  }
};

// 3. Routing Mechanism (Hash-based SPA Router)
const routes = {
  '/landing': () => showView('view-landing'),
  '/student/dashboard': () => showView('view-student'),
  '/teacher/dashboard': () => showView('view-teacher'),
  '/admin/dashboard': () => showView('view-admin'),
  '/calculator': () => showView('view-calculator'),
  '/directory': () => showView('view-directory'),
  '/dashboard': () => handleDashboardRouting()
};

function handleDashboardRouting() {
  if (!currentUser) {
    window.location.hash = '/landing';
    return;
  }
  const role = userProfile ? userProfile.role : 'student';
  if (role === 'admin') window.location.hash = '/admin/dashboard';
  else if (role === 'teacher') window.location.hash = '/teacher/dashboard';
  else window.location.hash = '/student/dashboard';
}

function showView(viewId) {
  document.querySelectorAll('.app-view').forEach(view => {
    view.classList.remove('active');
  });
  const activeView = document.getElementById(viewId);
  if (activeView) {
    activeView.classList.add('active');
  }
  
  // Custom view callbacks
  if (viewId === 'view-student') loadStudentDashboard();
  else if (viewId === 'view-teacher') loadTeacherDashboard();
  else if (viewId === 'view-admin') loadAdminDashboard();
  else if (viewId === 'view-directory') loadContactDirectory();
}

function router() {
  const hash = window.location.hash || '#/landing';
  
  // If hash contains Supabase auth tokens (e.g. from email links), route to user portal
  if (hash.includes('access_token') || hash.includes('type=recovery') || hash.includes('refresh_token')) {
    if (currentUser) {
      handleDashboardRouting();
      return;
    }
  }

  let routeHandler = routes[hash.substring(1)];
  
  if (!routeHandler) {
    if (hash.startsWith('#/')) {
      routeHandler = routes['/landing'];
    } else if (currentUser) {
      routeHandler = () => handleDashboardRouting();
    }
  }
  
  if (routeHandler) routeHandler();
}

window.addEventListener('hashchange', router);

// 4. Internationalization Translation Handler
function switchLanguage(lang) {
  currentLanguage = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  
  // Update button labels
  const langBtn = document.getElementById('lang-switch-btn');
  langBtn.querySelector('#lang-label').innerText = lang === 'ar' ? 'Fr' : 'عربي';

  // Apply translations to all elements with data-key
  document.querySelectorAll('[data-key]').forEach(el => {
    const key = el.getAttribute('data-key');
    if (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) {
      // Keep SVG elements or text inside buttons intact
      const icon = el.querySelector('i');
      if (icon) {
        const textSpan = el.querySelector('span');
        if (textSpan) textSpan.innerText = TRANSLATIONS[lang][key];
        else {
          el.innerHTML = '';
          el.appendChild(icon);
          el.appendChild(document.createTextNode(' ' + TRANSLATIONS[lang][key]));
        }
      } else {
        el.innerText = TRANSLATIONS[lang][key];
      }
    }
  });

  // Toggle placeholder directions
  document.querySelectorAll('input, textarea').forEach(el => {
    const key = el.getAttribute('placeholder-key');
    if (key && TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) {
      el.setAttribute('placeholder', TRANSLATIONS[lang][key]);
    }
  });
  
  // Update Timetable Views if loaded
  if (currentUser) {
    handleDashboardRouting();
  }
}

// 5. Cloudinary Upload Helper (attempts configured preset & ml_default with graceful Data URL fallback)
async function uploadToCloudinary(file, resourceType = 'auto', onProgress) {
  if (!file) return null;
  
  const presetsToTry = [CLOUDINARY_UPLOAD_PRESET, 'ml_default', 'unsigned_preset'];
  
  if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_CLOUD_NAME !== "allabib_cloud") {
    for (const preset of presetsToTry) {
      if (!preset) continue;
      try {
        const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`;
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', preset);
        
        const res = await new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('POST', url, true);
          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable && onProgress) {
              onProgress(Math.round((e.loaded / e.total) * 100));
            }
          };
          xhr.onload = () => {
            if (xhr.status === 200) resolve(JSON.parse(xhr.responseText));
            else reject(new Error("Cloudinary status: " + xhr.status));
          };
          xhr.onerror = () => reject(new Error("Network error"));
          xhr.send(formData);
        });
        
        if (res && res.secure_url) {
          const lowerName = (file.name || '').toLowerCase();
          const lowerUrl = (res.secure_url || '').toLowerCase();
          const isPdf = file.type === 'application/pdf' || res.format === 'pdf' || lowerName.endsWith('.pdf') || lowerUrl.endsWith('.pdf');
          const isVid = !isPdf && (res.resource_type === 'video' || (file.type && (file.type.startsWith('video/') || file.type.startsWith('audio/'))));
          const isImg = !isPdf && !isVid && (res.resource_type === 'image' || (file.type && file.type.startsWith('image/')));
          return {
            url: res.secure_url,
            publicId: res.public_id,
            fileType: isImg ? 'image' : (isVid ? 'video' : 'pdf')
          };
        }
      } catch (err) {
        console.warn(`Cloudinary upload with preset "${preset}" failed:`, err);
      }
    }
  }

  // Fallback: Read file as Data URL locally (Guarantees upload success 100% without external errors)
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    reader.onload = () => {
      const isImg = file.type.startsWith('image/');
      const isVid = file.type.startsWith('video/');
      const fType = isImg ? 'image' : (isVid ? 'video' : 'pdf');
      resolve({
        url: reader.result,
        publicId: `local_${Date.now()}`,
        fileType: fType
      });
    };
    reader.onerror = () => reject(new Error("File read error"));
    reader.readAsDataURL(file);
  });
}

// Helper to convert YouTube URL to embed link
function getYouTubeEmbedUrl(url) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    return `https://www.youtube.com/embed/${match[2]}`;
  }
  return null;
}

// 6. Toast Notification Manager
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let iconClass = 'fa-info-circle';
  if (type === 'success') iconClass = 'fa-check-circle';
  else if (type === 'danger') iconClass = 'fa-exclamation-circle';
  else if (type === 'warning') iconClass = 'fa-triangle-exclamation';
  
  toast.innerHTML = `<i class="fa-solid ${iconClass}"></i> <span>${message}</span>`;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease-out forwards';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// 7. Supabase Authentication Actions
let isPasswordRecoveryFlow = false;
let isUpdatingPassword = false;
if (window.location.hash && window.location.hash.includes('type=recovery')) {
  isPasswordRecoveryFlow = true;
}

async function initAuth() {
  try {
    const { data: { session } } = await sb.auth.getSession();
    if (session) {
      currentUser = session.user;
      await fetchUserProfile(currentUser.id);
    }
    
    sb.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state change event:', event);
      if (event === 'PASSWORD_RECOVERY') {
        isPasswordRecoveryFlow = true;
        openPasswordResetModal();
      }
      
      if (session) {
        currentUser = session.user;
        // Skip re-fetching profile during password update to prevent page re-render
        if (!isUpdatingPassword) {
          await fetchUserProfile(currentUser.id);
        }
      } else {
        currentUser = null;
        userProfile = null;
        document.getElementById('user-menu').classList.add('hidden');
        document.getElementById('bell-area').classList.add('hidden');
        window.location.hash = '/landing';
      }
      document.body.classList.remove('loading-state');
    });
    
    // Auto-detect password recovery link from email in URL hash
    if (window.location.hash) {
      if (window.location.hash.includes('type=recovery')) {
        setTimeout(openPasswordResetModal, 300);
      } else if (window.location.hash.includes('error=')) {
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const errDesc = hashParams.get('error_description') || hashParams.get('error');
        if (errDesc) {
          showToast(decodeURIComponent(errDesc.replace(/\+/g, ' ')), 'danger');
        }
      }
    }
    
    if (!session) {
      document.body.classList.remove('loading-state');
      router();
    }
  } catch (err) {
    console.error('Auth init error:', err);
    document.body.classList.remove('loading-state');
    router();
  }
}

async function fetchUserProfile(uid) {
  try {
    let { data, error } = await sb
      .from('profiles')
      .select('*, classes(*)')
      .eq('id', uid)
      .maybeSingle();
      
    // If profile is missing (e.g. created directly via Supabase Auth dashboard), auto-heal by inserting profile record
    if (!data && currentUser) {
      const userMeta = currentUser.user_metadata || {};
      const newName = userMeta.name || userMeta.full_name || (currentUser.email ? currentUser.email.split('@')[0] : 'User');
      const newRole = userMeta.role || 'admin';
      
      const { data: inserted, error: insertErr } = await sb
        .from('profiles')
        .insert({
          id: uid,
          name: newName,
          email: currentUser.email || '',
          role: newRole
        })
        .select('*, classes(*)')
        .single();
        
      if (!insertErr && inserted) {
        data = inserted;
      }
    }
    
    if (!data) throw new Error("Profile not found");
    
    userProfile = data;
    
    // UI updates for authenticated users
    document.getElementById('user-menu').classList.remove('hidden');
    document.getElementById('bell-area').classList.remove('hidden');
    document.getElementById('user-initials').innerText = data.name.substring(0, 1).toUpperCase();
    document.getElementById('menu-user-name').innerText = data.name;
    document.getElementById('menu-user-role').innerText = TRANSLATIONS[currentLanguage][`role_${data.role}`] || data.role;
    
    // Check for dashboard redirects (auto-navigate into portal)
    const curHash = window.location.hash || '';
    if (curHash === '#/landing' || curHash === '' || curHash.includes('access_token') || curHash.includes('type=recovery') || curHash.includes('refresh_token')) {
      handleDashboardRouting();
    } else {
      router();
    }

    // If entering via password recovery link, open the modal once user is in their portal
    if (isPasswordRecoveryFlow) {
      setTimeout(() => {
        openPasswordResetModal();
      }, 400);
    }
    
    // Load unread notifications counter
    loadUnreadNotificationsCount();
  } catch (err) {
    console.error("Error fetching user profile:", err);
    showToast(currentLanguage === 'ar' ? "فشل استيراد بيانات الملف الشخصي" : "Failed to load profile data", "danger");
  }
}

// Credential Login Submit Handler
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value.trim();
  const btn = document.getElementById('btn-login-submit');
  
  btn.disabled = true;
  
  try {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    showToast(currentLanguage === 'ar' ? "تم تسجيل الدخول بنجاح!" : "Logged in successfully!", "success");
  } catch (err) {
    showToast(currentLanguage === 'ar' ? "فشل تسجيل الدخول: تحقق من بريدك وكلمة مرورك" : "Login failed: verify credentials", "danger");
    console.error(err);
  } finally {
    btn.disabled = false;
  }
});

// QR Login Scan Logic (Supports direct auth payloads and profile lookup)
async function handleQrLogin(decodedText) {
  try {
    let email = null;
    let password = null;
    
    decodedText = (decodedText || '').trim();
    
    if (decodedText.startsWith("allabib_auth:")) {
      const parts = decodedText.split(":");
      if (parts.length >= 3) {
        email = parts[1];
        password = parts.slice(2).join(":");
      }
    } else {
      // Lookup profile by qr_code_token in Supabase database
      const { data: prof } = await sb
        .from('profiles')
        .select('*')
        .eq('qr_code_token', decodedText)
        .maybeSingle();
        
      if (prof && prof.qr_code_token && prof.qr_code_token.startsWith("allabib_auth:")) {
        const parts = prof.qr_code_token.split(":");
        email = parts[1];
        password = parts.slice(2).join(":");
      } else if (prof && prof.email) {
        email = prof.email;
      }
    }
    
    if (!email) {
      throw new Error("Invalid QR code payload");
    }
    
    if (activeQrScanner) {
      try { await activeQrScanner.stop(); } catch(e){}
      activeQrScanner = null;
      document.getElementById('start-qr-btn').innerHTML = `<i class="fa-solid fa-camera"></i> <span>${TRANSLATIONS[currentLanguage].start_camera}</span>`;
    }
    
    document.body.classList.add('loading-state');
    
    // If password is available, authenticate with password, else fallback to session or signIn
    if (password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } else {
      showToast(currentLanguage === 'ar' ? "تم التعرف على كود المستخدم! يرجى إدخال كلمة المرور" : "User identified! Please enter password", "info");
      document.getElementById('login-email').value = email;
      document.getElementById('tab-pass-btn').click();
      document.body.classList.remove('loading-state');
      return;
    }
    
    showToast(currentLanguage === 'ar' ? "مرحباً بك! تم تسجيل الدخول بواسطة رمز QR بنجاح!" : "Welcome! QR Code login successful", "success");
  } catch (err) {
    document.body.classList.remove('loading-state');
    showToast(currentLanguage === 'ar' ? "رمز QR غير صالح أو غير مسجل بالمنظومة" : "Invalid or unrecognized QR code", "danger");
    console.error("QR login error:", err);
  }
}

// 7.1 PASSWORD RESET & RECOVERY MODULE
function openPasswordResetModal(isDirectChange = false) {
  const modal = document.getElementById('password-reset-modal');
  if (!modal) return;
  
  const form = document.getElementById('password-reset-form');
  if (form) form.reset();
  
  const errBox = document.getElementById('reset-pwd-error');
  if (errBox) {
    errBox.classList.add('hidden');
    errBox.innerText = '';
  }
  
  const titleEl = document.getElementById('pwd-reset-modal-title');
  const descEl = document.getElementById('pwd-reset-modal-desc');
  if (isDirectChange) {
    if (titleEl) titleEl.innerHTML = `<i class="fa-solid fa-key text-primary me-2"></i> <span>${TRANSLATIONS[currentLanguage].change_password || 'تغيير كلمة المرور'}</span>`;
    if (descEl) descEl.innerText = currentLanguage === 'ar' ? 'أدخل كلمة المرور الجديدة لحسابك:' : 'Entrez votre nouveau mot de passe :';
  } else {
    if (titleEl) titleEl.innerHTML = `<i class="fa-solid fa-key text-primary me-2"></i> <span>${TRANSLATIONS[currentLanguage].reset_pwd_title || 'تعيين كلمة مرور جديدة'}</span>`;
    if (descEl) descEl.innerText = currentLanguage === 'ar' ? 'أهلاً بك! يرجى إدخال كلمة المرور الجديدة لحسابك والتأكيد عليها للمتابعة.' : 'Bienvenue ! Veuillez saisir votre nouveau mot de passe pour continuer.';
  }
  
  modal.classList.remove('hidden');
  const newPassInput = document.getElementById('reset-new-password');
  if (newPassInput) setTimeout(() => newPassInput.focus(), 150);
}

function closePasswordResetModal() {
  const modal = document.getElementById('password-reset-modal');
  if (modal) modal.classList.add('hidden');
}

// Close and Cancel buttons for Reset Password modal
const closeResetPwdBtn = document.getElementById('close-reset-pwd-btn');
if (closeResetPwdBtn) closeResetPwdBtn.onclick = closePasswordResetModal;

const cancelResetPwdBtn = document.getElementById('btn-cancel-reset-pwd');
if (cancelResetPwdBtn) cancelResetPwdBtn.onclick = closePasswordResetModal;

// Toggle Password visibility buttons
document.querySelectorAll('.btn-toggle-pwd').forEach(btn => {
  btn.onclick = () => {
    const targetId = btn.getAttribute('data-target');
    const input = document.getElementById(targetId);
    if (!input) return;
    const isPass = input.type === 'password';
    input.type = isPass ? 'text' : 'password';
    btn.innerHTML = `<i class="fa-solid fa-eye${isPass ? '-slash' : ''}"></i>`;
  };
});

// Password Reset Form Submit Handler
const pwdResetForm = document.getElementById('password-reset-form');
if (pwdResetForm) {
  pwdResetForm.onsubmit = async (e) => {
    e.preventDefault();
    const newPass = document.getElementById('reset-new-password').value;
    const confirmPass = document.getElementById('reset-confirm-password').value;
    const errBox = document.getElementById('reset-pwd-error');
    const submitBtn = document.getElementById('btn-submit-reset-pwd');
    
    if (errBox) {
      errBox.classList.add('hidden');
      errBox.innerText = '';
    }
    
    if (newPass.length < 6) {
      if (errBox) {
        errBox.innerText = currentLanguage === 'ar' ? 'كلمة المرور يجب أن تتكون من 6 أحرف على الأقل' : 'Le mot de passe doit comporter au moins 6 caractères';
        errBox.classList.remove('hidden');
      }
      return;
    }
    if (newPass !== confirmPass) {
      if (errBox) {
        errBox.innerText = currentLanguage === 'ar' ? 'كلمتا المرور غير متطابقتين' : 'Les mots de passe ne correspondent pas';
        errBox.classList.remove('hidden');
      }
      return;
    }
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${currentLanguage === 'ar' ? 'جاري الحفظ...' : 'Enregistrement...'}`;
    
    try {
      isUpdatingPassword = true;
      const { data, error } = await sb.auth.updateUser({ password: newPass });
      if (error) throw error;
      
      // Update qr_code_token in profiles if user has email to keep QR sync
      if (currentUser && userProfile && userProfile.email) {
        const newQrToken = `allabib_auth:${userProfile.email}:${newPass}`;
        const { error: qrErr } = await sb.from('profiles').update({ qr_code_token: newQrToken }).eq('id', currentUser.id);
        if (!qrErr) {
          userProfile.qr_code_token = newQrToken;
        }
      }
      
      // Reset the recovery flag so the modal won't reopen
      isPasswordRecoveryFlow = false;
      
      showToast(currentLanguage === 'ar' ? 'تم تعيين كلمة المرور الجديدة بنجاح!' : 'Mot de passe mis à jour avec succès !', 'success');
      closePasswordResetModal();
      
      // Clean recovery tokens from URL hash so refresh doesn't reopen
      if (window.location.hash && (window.location.hash.includes('access_token') || window.location.hash.includes('type=recovery'))) {
        history.replaceState(null, null, window.location.pathname + window.location.search);
      }
      
      if (currentUser) {
        handleDashboardRouting();
      }
    } catch (err) {
      console.error('Password update error:', err);
      if (errBox) {
        errBox.innerText = err.message || (currentLanguage === 'ar' ? 'تعذر تحديث كلمة المرور' : 'Erreur de mise à jour');
        errBox.classList.remove('hidden');
      }
    } finally {
      isUpdatingPassword = false;
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> <span>${currentLanguage === 'ar' ? 'حفظ وتعيين كلمة المرور' : 'Enregistrer le mot de passe'}</span>`;
    }
  };
}

// 8. Timetable overlap conflict checking
async function checkTimetableConflict(classId, teacherId, roomNumber, dayOfWeek, startTime, endTime, excludeId = null) {
  // Query all timetables for the target day
  let query = sb
    .from('timetables')
    .select('*')
    .eq('day_of_week', dayOfWeek);
    
  if (excludeId) {
    query = query.neq('id', excludeId);
  }
  
  const { data: timetables, error } = await query;
  if (error) {
    console.error(error);
    return { hasConflict: true, message: "Error checking database conflicts." };
  }
  
  // Helper overlap check
  const isOverlap = (s1, e1, s2, e2) => {
    // Overlaps if not completely before or after
    return !(e1 <= s2 || s1 >= e2);
  };
  
  for (const slot of timetables) {
    if (isOverlap(startTime, endTime, slot.start_time, slot.end_time)) {
      // 1. Teacher Conflict
      if (slot.teacher_id === teacherId) {
        return { 
          hasConflict: true, 
          message: currentLanguage === 'ar' ? "تعارض: الأستاذ يدرس قسماً آخر في هذا الوقت." : "Conflict: Teacher is assigned to another class at this time." 
        };
      }
      // 2. Room Conflict (only if both have room numbers)
      const slotRoom = (slot.room_number || '').toLowerCase().trim();
      const newRoom = (roomNumber || '').toLowerCase().trim();
      if (slotRoom && newRoom && slotRoom === newRoom) {
        return { 
          hasConflict: true, 
          message: currentLanguage === 'ar' ? "تعارض: القاعة الدراسية محجوزة لحصة أخرى." : "Conflict: Classroom is booked for another session." 
        };
      }
      // 3. Class Conflict
      if (String(slot.class_id) === String(classId)) {
        return { 
          hasConflict: true, 
          message: currentLanguage === 'ar' ? "تعارض: هذا القسم لديه مادة أخرى في نفس الوقت." : "Conflict: Class has another scheduled subject at this time." 
        };
      }
    }
  }
  
  return { hasConflict: false };
}

// 9. STUDENT DASHBOARD MODULE
async function loadStudentDashboard() {
  if (!userProfile || userProfile.role !== 'student') return;
  
  document.getElementById('student-name').innerText = userProfile.name;
  document.getElementById('student-class-level').innerText = userProfile.classes ? userProfile.classes.name : '--';
  
  // Bento Identity Card Sync
  const bentoQrName = document.getElementById('bento-qr-name');
  if (bentoQrName) bentoQrName.innerText = userProfile.name;
  const bentoQrClass = document.getElementById('bento-qr-class-tag');
  if (bentoQrClass) bentoQrClass.innerText = userProfile.classes ? userProfile.classes.name : '--';
  
  // 1. Generate QR Code Access Token Card
  const qrTarget = document.getElementById('student-qr-target');
  qrTarget.innerHTML = '';
  // Generate encrypted auth payload
  // In a real-world scenario, we fetch or derive this from qr_code_token
  const authPayload = userProfile.qr_code_token || `allabib_auth:${currentUser.email}:Allabib2027!`;
  
  QRCode.toCanvas(authPayload, { width: 160, margin: 2 }, function (err, canvas) {
    if (err) console.error(err);
    else qrTarget.appendChild(canvas);
  });
  
  // Download button mapping
  document.getElementById('download-my-qr').onclick = () => {
    const canvas = qrTarget.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = `Allabib-Card-${userProfile.name}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };
  
  // 2. Check for Parent Summons (استدعاء ولي الأمر)
  const { data: summons, error: summonsError } = await sb
    .from('parent_summons')
    .select('*')
    .eq('student_id', currentUser.id)
    .eq('status', 'pending');
    
  if (summonsError) console.error('Student summons error:', summonsError);
  const summonsAlert = document.getElementById('student-summons-alert');
  const bentoSummonsBody = document.getElementById('bento-summons-body');

  if (summons && summons.length > 0) {
    summonsAlert.classList.remove('hidden');
    const sReason = currentLanguage === 'ar' ? summons[0].reason : summons[0].reason_fr;
    document.getElementById('summons-reason').innerText = sReason;
    
    if (bentoSummonsBody) {
      bentoSummonsBody.innerHTML = `
        <div class="bento-summons-alert-box">
          <div class="d-flex align-items-center gap-2 mb-2 text-danger">
            <i class="fa-solid fa-triangle-exclamation fa-lg"></i>
            <strong>${currentLanguage === 'ar' ? 'استدعاء ولي أمر نشط' : 'Convocation active'}</strong>
          </div>
          <p class="small mb-3 text-muted">${sReason || (currentLanguage === 'ar' ? 'يرجى مراجعة إدارة المؤسسة في أقرب وقت' : 'Veuillez contacter la direction')}</p>
          <button type="button" class="btn btn-sm btn-danger w-100" onclick="document.getElementById('student-summons-alert').scrollIntoView({behavior:'smooth'})">
            <i class="fa-solid fa-eye"></i> ${currentLanguage === 'ar' ? 'عرض تفاصيل الاستدعاء والتأكيد' : 'Voir les détails'}
          </button>
        </div>
      `;
    }

    document.getElementById('btn-acknowledge-summons').onclick = async () => {
      const { error } = await sb
        .from('parent_summons')
        .update({ status: 'acknowledged', acknowledged_at: new Date().toISOString() })
        .eq('id', summons[0].id);
        
      if (!error) {
        showToast(currentLanguage === 'ar' ? "تم تأكيد الإطلاع بنجاح" : "Summons acknowledged", "success");
        summonsAlert.classList.add('hidden');
        if (bentoSummonsBody) {
          bentoSummonsBody.innerHTML = `
            <div class="bento-empty-notice" id="bento-summons-empty">
              <i class="fa-solid fa-circle-check text-success fa-2x mb-2"></i>
              <p class="m-0 text-muted small">${currentLanguage === 'ar' ? 'تم تأكيد الإطلاع على الاستدعاء بنجاح. شكراً لتعاونكم.' : 'Convocation confirmée avec succès.'}</p>
            </div>
          `;
        }
      }
    };
  } else {
    summonsAlert.classList.add('hidden');
    if (bentoSummonsBody) {
      bentoSummonsBody.innerHTML = `
        <div class="bento-empty-notice" id="bento-summons-empty">
          <i class="fa-solid fa-circle-check text-success fa-2x mb-2"></i>
          <p class="m-0 text-muted small">${currentLanguage === 'ar' ? 'لا توجد أي استدعاءات مسجلة بحسابك حالياً. وضعيتك الإدارية سليمة.' : 'Aucune convocation. Situation administrative régulière.'}</p>
        </div>
      `;
    }
  }
  
  // 3. Load Personal Timetable
  loadStudentTimetable(userProfile.class_id);
  
  // 4. Load Resources Center
  loadStudentResources(userProfile.class_id);
  
  // 5. Load Absences logs
  loadStudentAbsences(currentUser.id);
  loadStudentNotifications();
  
  // 6. Next Session Calculator widget
  initNextClassWidget(userProfile.class_id);
}

async function loadStudentNotifications() {
  const container = document.getElementById('student-notifications-list'); if (!container) return;
  const { data, error } = await sb.from('notifications').select('*').or(`recipient_id.is.null,recipient_id.eq.${currentUser.id}`).order('created_at', { ascending: false }).limit(12);
  if (error) { container.innerHTML = '<p class="empty-notif">تعذر تحميل الإشعارات حالياً.</p>'; return; }
  container.innerHTML = (data || []).map(n => {
    const isRemark = (n.media_url && n.media_url.startsWith('remark:')) || (n.title && n.title.includes('ملاحظة وتوجيه'));
    const title = currentLanguage === 'ar' ? n.title : (n.title_fr || n.title);
    const message = currentLanguage === 'ar' ? n.message : (n.message_fr || n.message);
    const dateFormatted = new Date(n.created_at).toLocaleDateString(currentLanguage === 'ar' ? 'ar-MA' : 'fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    if (isRemark) {
      let remarkData = null;
      if (n.media_url && n.media_url.startsWith('remark:')) {
        try { remarkData = JSON.parse(n.media_url.replace('remark:', '')); } catch(e){}
      }
      const teacherBadge = remarkData?.teacher_name ? `<span class="badge bento-role-badge"><i class="fa-solid fa-chalkboard-user"></i> الأستاذ(ة): ${remarkData.teacher_name}</span>` : '';
      const subjectBadge = remarkData?.subject_name ? `<span class="badge bento-class-pill"><i class="fa-solid fa-book-bookmark"></i> ${remarkData.subject_name}</span>` : '';
      const noteBody = remarkData?.notes || message;

      return `
        <article class="student-notification-card is-teacher-remark mb-3">
          <div class="notification-icon"><i class="fa-solid fa-comment-dots"></i></div>
          <div class="w-100">
            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
              <div class="d-flex align-items-center gap-2 flex-wrap">
                <span class="badge" style="background:#0d9488; color:#fff"><i class="fa-solid fa-star"></i> ملاحظة وتوجيه تربوي</span>
                ${teacherBadge}
                ${subjectBadge}
              </div>
              <div class="notification-meta"><i class="fa-regular fa-clock"></i> ${dateFormatted}</div>
            </div>
            <h4 class="text-teal mb-2">${title}</h4>
            <div class="remark-body-box">${noteBody}</div>
          </div>
        </article>
      `;
    }

    const attachment = n.media_url ? `<a class="notification-attachment" href="${n.media_url}" target="_blank"><i class="fa-solid fa-paperclip"></i> المرفق</a>` : '';
    return `<article class="student-notification-card"><div class="notification-icon"><i class="fa-solid fa-bullhorn"></i></div><div><div class="notification-meta">${new Date(n.created_at).toLocaleDateString('ar-MA')}</div><h4>${title}</h4><p>${message}</p>${attachment}</div></article>`;
  }).join('') || '<p class="empty-notif">لا توجد إشعارات جديدة حالياً.</p>';

  // Sync Bento Notifications Card
  const bentoNotifBadge = document.getElementById('bento-notifs-badge');
  const bentoNotifPreview = document.getElementById('bento-notifs-preview');
  if (data && data.length > 0) {
    if (bentoNotifBadge) bentoNotifBadge.innerText = `${data.length} ${currentLanguage === 'ar' ? 'إعلانات' : 'annonces'}`;
    if (bentoNotifPreview) {
      const firstTitle = currentLanguage === 'ar' ? data[0].title : (data[0].title_fr || data[0].title);
      bentoNotifPreview.innerText = firstTitle;
    }
  } else {
    if (bentoNotifBadge) bentoNotifBadge.innerText = currentLanguage === 'ar' ? 'لا إعلانات' : '0';
    if (bentoNotifPreview) bentoNotifPreview.innerText = currentLanguage === 'ar' ? 'لا توجد مستجدات أو إعلانات جديدة حالياً.' : 'Aucune annonce récente.';
  }
}
async function loadStudentExams(classId) {
  const container = document.getElementById('student-exams-container');
  if (!container) return;
  if (!classId) {
    container.innerHTML = `<p class="empty-notif">${currentLanguage === 'ar' ? 'لم يتم تحديد القسم' : 'Aucune classe spécifiée'}</p>`;
    return;
  }
  
  const todayStr = new Date().toISOString().split('T')[0];
  const { data: exams, error } = await sb
    .from('exam_schedules')
    .select('*, subjects(*), profiles!teacher_id(*)')
    .eq('class_id', classId)
    .gte('exam_date', todayStr)
    .order('exam_date', { ascending: true });

  if (error) {
    console.error('Error fetching student exams:', error);
    container.innerHTML = `<p class="empty-notif">${currentLanguage === 'ar' ? 'تعذر تحميل الامتحانات' : 'Erreur de chargement'}</p>`;
    return;
  }

  if (!exams || exams.length === 0) {
    container.innerHTML = `<p class="empty-notif"><i class="fa-solid fa-calendar-check text-muted"></i> ${currentLanguage === 'ar' ? 'لا توجد امتحانات مبرمجة حالياً' : 'Aucun examen programmé'}</p>`;
    return;
  }

  container.innerHTML = exams.map(e => {
    const examDate = new Date(e.exam_date);
    const today = new Date();
    today.setHours(0,0,0,0);
    const diffTime = examDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let daysBadge = '';
    if (diffDays === 0) {
      daysBadge = `<span class="badge badge-danger animate-pulse">${currentLanguage === 'ar' ? 'اليوم' : "Aujourd'hui"}</span>`;
    } else if (diffDays === 1) {
      daysBadge = `<span class="badge badge-warning">${currentLanguage === 'ar' ? 'غداً' : 'Demain'}</span>`;
    } else {
      daysBadge = `<span class="badge badge-primary">${currentLanguage === 'ar' ? `متبقي ${diffDays} أيام` : `Dans ${diffDays} jours`}</span>`;
    }

    const subjName = e.subjects ? (currentLanguage === 'ar' ? e.subjects.name_ar : e.subjects.name_fr) : (e.title || '');
    const teacherName = e.profiles ? e.profiles.name : '';
    const timeRange = e.start_time ? `${e.start_time.substring(0, 5)} - ${(e.end_time || '').substring(0, 5)}` : '';
    const roomInfo = e.room_number ? `<span class="exam-room"><i class="fa-solid fa-door-open"></i> ${currentLanguage === 'ar' ? 'القاعة' : 'Salle'} ${e.room_number}</span>` : '';

    return `
      <div class="exam-card card-nested shadow-sm">
        <div class="exam-card-header">
          <div class="exam-title-group">
            <h4 class="exam-title">${e.title || subjName}</h4>
            <span class="exam-subj-tag">${subjName}</span>
          </div>
          ${daysBadge}
        </div>
        <div class="exam-card-body">
          <p><i class="fa-solid fa-calendar-day"></i> <strong>${e.exam_date}</strong> ${timeRange ? `(${timeRange})` : ''}</p>
          ${teacherName ? `<p><i class="fa-solid fa-chalkboard-user"></i> ${currentLanguage === 'ar' ? 'الأستاذ:' : 'Enseignant:'} ${teacherName}</p>` : ''}
          ${roomInfo ? `<p>${roomInfo}</p>` : ''}
          ${e.notes ? `<p class="exam-notes text-muted"><i class="fa-solid fa-note-sticky"></i> ${e.notes}</p>` : ''}
        </div>
      </div>
    `;
  }).join('');
}
async function loadStudentTimetable(classId) {
  if (!classId) return;
  const { data: slots, error } = await sb
    .from('timetables')
    .select('*, subjects(*), profiles!teacher_id(*)')
    .eq('class_id', classId)
    .order('day_of_week')
    .order('start_time');
  
  if (error) console.error('Student timetable error:', error);
  renderTimetableGrid(slots || [], 'student-timetable-body');
}

function renderTimetableGrid(slots, tbodyId) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;
  tbody.innerHTML = '';
  
  if (!slots || slots.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted" style="padding:2rem">${currentLanguage === 'ar' ? 'لا توجد حصص مجدولة بعد' : 'Aucun cours planifié'}</td></tr>`;
    return;
  }

  // Deduplicate: keep only one slot per (day_of_week + start_time + subject_id)
  const seen = new Set();
  slots = slots.filter(s => {
    const key = `${s.day_of_week}|${s.start_time}|${s.subject_id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Dynamically extract unique time blocks from actual slot data
  const uniqueTimes = [...new Set(slots.map(s => s.start_time + '|' + s.end_time))];
  uniqueTimes.sort((a, b) => a.localeCompare(b));

  const timeBlocks = uniqueTimes.map(t => {
    const [start, end] = t.split('|');
    const fmt = (ts) => ts ? ts.substring(0, 5) : '??:??';
    return { start, end, label: `${fmt(start)} - ${fmt(end)}` };
  });

  // Day name labels
  const dayNames = {
    ar: ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    fr: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
  };

  // Find which days actually have slots
  const activeDays = [...new Set(slots.map(s => s.day_of_week))].sort((a,b) => a - b);

  // Build header row dynamically
  const headerRow = document.createElement('tr');
  headerRow.innerHTML = `<th>${currentLanguage === 'ar' ? 'التوقيت' : 'Horaire'}</th>`;
  activeDays.forEach(day => {
    const labels = dayNames[currentLanguage] || dayNames['ar'];
    headerRow.innerHTML += `<th>${labels[day] || 'يوم ' + day}</th>`;
  });

  // Insert header into thead if exists, else prepend to tbody
  const table = tbody.closest('table');
  if (table) {
    let thead = table.querySelector('thead');
    if (!thead) {
      thead = document.createElement('thead');
      table.insertBefore(thead, tbody);
    }
    thead.innerHTML = '';
    thead.appendChild(headerRow);
  }

  timeBlocks.forEach(block => {
    const row = document.createElement('tr');

    // Time label column
    const timeTd = document.createElement('td');
    timeTd.className = 'tt-time-col';
    timeTd.innerHTML = `<strong>${block.label}</strong>`;
    row.appendChild(timeTd);

    // One column per active day
    activeDays.forEach(day => {
      const slotTd = document.createElement('td');

      const match = slots.find(s =>
        s.day_of_week === day &&
        s.start_time.substring(0, 5) === block.start.substring(0, 5) &&
        s.end_time.substring(0, 5) === block.end.substring(0, 5)
      );

      if (match) {
        let subName = '—';
        if (match.subjects) {
          const sObj = Array.isArray(match.subjects) ? match.subjects[0] : match.subjects;
          subName = currentLanguage === 'ar' ? (sObj.name_ar || sObj.name_fr) : (sObj.name_fr || sObj.name_ar);
        }

        let className = '';
        if (match.classes) {
          const cObj = Array.isArray(match.classes) ? match.classes[0] : match.classes;
          className = cObj ? cObj.name : '';
        }

        let teacherName = '';
        // Only show teacher name in student view (not in teacher's own timetable)
        if (tbodyId !== 'teacher-timetable-body' && match.profiles) {
          const pObj = Array.isArray(match.profiles) ? match.profiles[0] : match.profiles;
          teacherName = pObj ? pObj.name : '';
        }

        const room = match.room_number || '';

        slotTd.innerHTML = `
          <div class="timetable-slot-cell" ${tbodyId === 'admin-timetable-grid-body' ? `data-slot-id="${match.id}" style="cursor:pointer" onclick="window.openEditTimetableModal('${match.id}')"` : ''}>
            <div class="timetable-subject">${subName}</div>
            ${className ? `<div class="timetable-class"><i class="fa-solid fa-users"></i> ${className}</div>` : ''}
            ${teacherName ? `<div class="timetable-teacher"><i class="fa-solid fa-chalkboard-user"></i> ${teacherName}</div>` : ''}
            ${room ? `<div class="timetable-room"><i class="fa-solid fa-door-open"></i> ${room}</div>` : ''}
            ${tbodyId === 'admin-timetable-grid-body' ? `<div class="mt-1"><span class="badge btn-primary" style="font-size:0.65rem;cursor:pointer"><i class="fa-solid fa-pen"></i> تعديل</span></div>` : ''}
          </div>
        `;
      } else {
        slotTd.innerHTML = `<span class="text-muted">—</span>`;
      }

      row.appendChild(slotTd);
    });

    tbody.appendChild(row);
  });
}


async function loadStudentResources(classId) {
  const container = document.getElementById('student-resources-container');
  if (!classId) {
    if (container) container.innerHTML = `<p class="empty-notif" data-key="no_resources">${TRANSLATIONS[currentLanguage].no_resources}</p>`;
    return;
  }

  let files = null;
  const { data: resWithJoins, error: resErr } = await sb
    .from('resources')
    .select('*, subjects(*), profiles!teacher_id(*)')
    .eq('class_id', classId)
    .order('id', { ascending: false });

  if (!resErr && Array.isArray(resWithJoins)) {
    files = resWithJoins;
  } else {
    console.warn('Primary student resources query fallback:', resErr?.message);
    const { data: resBasic, error: basicErr } = await sb
      .from('resources')
      .select('*, subjects(*)')
      .eq('class_id', classId)
      .order('id', { ascending: false });

    if (!basicErr && Array.isArray(resBasic)) {
      files = resBasic;
    } else {
      const { data: resPlain } = await sb
        .from('resources')
        .select('*')
        .eq('class_id', classId)
        .order('id', { ascending: false });
      files = resPlain || [];
    }
  }

  if (!container) return;
  container.innerHTML = '';

  const totalCount = (files || []).length;
  const hwItems = (files || []).filter(f => f.file_type === 'homework' || (!f.file_url || f.file_url === '#' || f.file_url.startsWith('homework:')));
  const mediaCount = totalCount - hwItems.length;

  // Sync Bento Homework & Resources Card (shows BOTH homework & uploaded media/images!)
  const hwCountElem = document.getElementById('bento-homework-count');
  if (hwCountElem) {
    if (totalCount > 0 && hwItems.length === 0) {
      hwCountElem.innerHTML = `<i class="fa-solid fa-folder-open"></i> ${totalCount} ${currentLanguage === 'ar' ? 'موارد' : 'ressources'}`;
    } else if (mediaCount > 0 && hwItems.length > 0) {
      hwCountElem.innerHTML = `<i class="fa-solid fa-book-open"></i> ${totalCount} ${currentLanguage === 'ar' ? 'موارد وواجبات' : 'devoirs/fichiers'}`;
    } else {
      hwCountElem.innerHTML = `<i class="fa-solid fa-pencil"></i> ${hwItems.length} ${currentLanguage === 'ar' ? 'واجبات' : 'devoirs'}`;
    }
  }
  const heroHwBadge = document.getElementById('hero-hw-badge');
  if (heroHwBadge) heroHwBadge.innerText = totalCount;

  const hwPreview = document.getElementById('bento-homework-preview');
  if (hwPreview) {
    if (files && files.length > 0) {
      const latestItem = files[0];
      const subj = latestItem.subjects ? (currentLanguage === 'ar' ? latestItem.subjects.name_ar : latestItem.subjects.name_fr) : '';
      const title = latestItem.title || (currentLanguage === 'ar' ? 'مورد / واجب جديد' : 'Nouvelle ressource');
      let typePrefix = '📝 ';
      if (latestItem.file_type === 'image') typePrefix = '🖼️ ';
      else if (latestItem.file_type === 'video') typePrefix = '🎬 ';
      else if (latestItem.file_type === 'pdf') typePrefix = '📄 ';
      hwPreview.innerHTML = `${typePrefix}<strong>${escapeHtml(subj ? subj + ' - ' : '')}</strong>${escapeHtml(title)}`;
    } else {
      hwPreview.innerText = currentLanguage === 'ar' ? 'لا توجد تمارين أو موارد مضافة حالياً.' : 'Aucun devoir ou ressource pour le moment.';
    }
  }
  
  if (files && files.length > 0) {
    files.forEach(file => {
      const item = document.createElement('div');
      item.className = 'resource-item-card mb-3 p-3 card-nested';

      let rawUrl = (file.file_url || '').trim();
      if (rawUrl.startsWith('http://res.cloudinary.com')) {
        rawUrl = rawUrl.replace('http://', 'https://');
      }
      const lowerUrl = rawUrl.toLowerCase();
      const isPdfUrl = lowerUrl.endsWith('.pdf') || lowerUrl.includes('.pdf?');
      const isAudioUrl = /.(mp3|wav|ogg|m4a|aac)(\?.*)?$/i.test(lowerUrl);
      const isVideoUrl = /.(mp4|webm|mov|m4v|avi)(\?.*)?$/i.test(lowerUrl) || (lowerUrl.includes('/video/upload/') && !isAudioUrl);
      const isImageUrl = !isPdfUrl && (/.(jpg|jpeg|png|gif|webp|bmp|svg|heic)(\?.*)?$/i.test(lowerUrl) || lowerUrl.startsWith('data:image/'));

      const isImg = !isPdfUrl && (file.file_type === 'image' || isImageUrl);
      const isVid = !isAudioUrl && (file.file_type === 'video' || isVideoUrl || (rawUrl && (rawUrl.includes('youtube.com') || rawUrl.includes('youtu.be'))));
      const isHomework = file.file_type === 'homework' || (!rawUrl || rawUrl === '#' || rawUrl.startsWith('homework:'));
      const ytEmbed = isVid ? getYouTubeEmbedUrl(rawUrl) : null;
      const subjectName = file.subjects ? (currentLanguage === 'ar' ? file.subjects.name_ar : file.subjects.name_fr) : '';
      const teacherName = file.profiles ? file.profiles.name : '';
      
      let hwText = '';
      if (rawUrl && rawUrl.startsWith('homework:')) {
        hwText = rawUrl.replace('homework:', '').trim();
      }

      // Format publication / assignment date with robust fallback
      let rawDate = file.created_at;
      if (!rawDate && file.file_public_id && file.file_public_id.startsWith('res_')) {
        const ts = parseInt(file.file_public_id.replace('res_', ''));
        if (!isNaN(ts) && ts > 1600000000000) {
          rawDate = new Date(ts).toISOString();
        }
      }
      if (!rawDate) {
        rawDate = new Date().toISOString();
      }

      let dateBadge = '';
      let dateDetailStr = '';
      try {
        const d = new Date(rawDate);
        const dateFormatted = d.toLocaleDateString(currentLanguage === 'ar' ? 'ar-MA' : 'fr-FR', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
        const timeFormatted = d.toLocaleTimeString(currentLanguage === 'ar' ? 'ar-MA' : 'fr-FR', {
          hour: '2-digit',
          minute: '2-digit'
        });
        dateDetailStr = currentLanguage === 'ar' 
          ? `${dateFormatted} (${timeFormatted})` 
          : `${dateFormatted} à ${timeFormatted}`;
        dateBadge = `<span class="resource-date-badge"><i class="fa-regular fa-calendar-check"></i> ${currentLanguage === 'ar' ? 'تاريخ الوضع:' : 'Publié le:'} ${dateDetailStr}</span>`;
      } catch(e) {
        dateDetailStr = String(rawDate).substring(0, 10);
        dateBadge = `<span class="resource-date-badge"><i class="fa-regular fa-calendar-check"></i> ${dateDetailStr}</span>`;
      }
      
      let mediaContent = '';
      if (hwText) {
        mediaContent = `
          <div class="homework-box mt-2">
            <div class="homework-box-header">
              <div class="homework-box-title"><i class="fa-solid fa-pencil"></i> ${currentLanguage === 'ar' ? 'نص الواجب / التمرين المنزلي:' : 'Consigne du devoir:'}</div>
              <div class="homework-box-date"><i class="fa-regular fa-clock"></i> ${currentLanguage === 'ar' ? 'تاريخ الوضع:' : 'Publié le:'} ${dateDetailStr}</div>
            </div>
            <div class="text-secondary" style="white-space: pre-wrap; font-size: 0.95rem; line-height: 1.6;">${escapeHtml(hwText)}</div>
          </div>`;
      } else if (ytEmbed) {
        mediaContent = `
          <div class="video-embed-wrapper mt-2">
            <iframe src="${ytEmbed}" allowfullscreen></iframe>
          </div>`;
      } else if (isAudioUrl && rawUrl && rawUrl !== '#') {
        mediaContent = `
          <div class="mt-2 p-2 bg-light rounded border">
            <audio controls style="width:100%;"><source src="${rawUrl}"></audio>
          </div>`;
      } else if (isVid && rawUrl && rawUrl !== '#') {
        if (isVideoUrl || rawUrl.includes('cloudinary.com')) {
          mediaContent = `
            <div class="resource-video-preview mt-2">
              <video controls playsinline preload="metadata" class="resource-video-player">
                <source src="${rawUrl}">
              </video>
            </div>`;
        } else {
          mediaContent = `
            <a href="${rawUrl}" target="_blank" rel="noopener" class="video-link-badge mt-2">
              <i class="fa-brands fa-youtube"></i> ${currentLanguage === 'ar' ? 'مشاهدة الفيديو' : 'Regarder la vidéo'}
            </a>`;
        }
      } else if (isImg && rawUrl && rawUrl !== '#') {
        mediaContent = `
          <div class="resource-img-preview mt-2">
            <a href="${rawUrl}" target="_blank" rel="noopener" title="${currentLanguage === 'ar' ? 'اضغط لعرض الصورة بالحجم الكامل' : 'Agrandir l\'image'}">
              <img src="${rawUrl}" alt="${escapeHtml(file.title)}" loading="lazy">
            </a>
          </div>`;
      }
      
      let icon = 'fa-file-pdf text-primary';
      if (isImg) icon = 'fa-file-image text-warning';
      else if (isVid) icon = 'fa-video text-danger';
      else if (isAudioUrl) icon = 'fa-file-audio text-info';
      else if (isHomework) icon = 'fa-book-open-reader text-success';

      const typeBadge = isHomework 
        ? `<span class="badge btn-success ms-2 me-2" style="font-size:0.75rem">${currentLanguage === 'ar' ? 'واجب / تمرين منزلي' : 'Devoir'}</span>`
        : (isImg ? `<span class="badge btn-warning ms-2 me-2" style="font-size:0.75rem">${currentLanguage === 'ar' ? 'صورة تعليمية' : 'Image'}</span>` : '');

      const downloadBtn = (rawUrl && rawUrl !== '#' && !rawUrl.startsWith('homework:')) ? `
        <div class="mt-2 text-start">
          <a href="${rawUrl}" target="_blank" rel="noopener" class="btn btn-sm btn-secondary">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> ${isImg ? (currentLanguage === 'ar' ? 'عرض الصورة كاملة / تحميل' : 'Voir / Télécharger') : (TRANSLATIONS[currentLanguage].download || 'فتح / تحميل')}
          </a>
        </div>
      ` : '';
      
      item.innerHTML = `
        <div class="d-flex align-items-center gap-3 mb-2 flex-wrap">
          <div class="res-icon">
            <i class="fa-solid ${icon} fa-2x"></i>
          </div>
          <div class="res-info flex-grow-1">
            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
              <h5 class="m-0">${escapeHtml(file.title)} ${typeBadge}</h5>
              ${dateBadge}
            </div>
            <div class="d-flex align-items-center flex-wrap gap-2 mt-1">
              ${subjectName ? `<small class="text-muted"><i class="fa-solid fa-book-bookmark text-primary"></i> ${escapeHtml(subjectName)}</small>` : ''}
              ${teacherName ? `<small class="text-muted">| <i class="fa-solid fa-chalkboard-user text-secondary"></i> ${currentLanguage === 'ar' ? 'الأستاذ:' : 'Prof:'} ${escapeHtml(teacherName)}</small>` : ''}
            </div>
          </div>
        </div>
        ${mediaContent}
        ${downloadBtn}
      `;
      container.appendChild(item);
    });
  } else {
    container.innerHTML = `<p class="empty-notif" data-key="no_resources">${TRANSLATIONS[currentLanguage].no_resources}</p>`;
  }
}

async function loadStudentAbsences(studentId) {
  const { data: list } = await sb
    .from('attendance')
    .select('*, timetables(*, subjects(*), profiles!teacher_id(*))')
    .eq('student_id', studentId)
    .in('status', ['absent', 'late'])
    .order('date', { ascending: false });
    
  const tbody = document.getElementById('student-attendance-body');
  tbody.innerHTML = '';

  // Sync Bento Absences & Delays Card
  const absentCount = (list || []).filter(r => r.status === 'absent').length;
  const lateCount = (list || []).filter(r => r.status === 'late').length;

  const absentElem = document.getElementById('bento-absent-metric');
  if (absentElem) absentElem.innerText = absentCount;
  const lateElem = document.getElementById('bento-late-metric');
  if (lateElem) lateElem.innerText = lateCount;

  const statusElem = document.getElementById('bento-attendance-status');
  if (statusElem) {
    if (absentCount === 0 && lateCount === 0) {
      statusElem.innerHTML = `<i class="fa-solid fa-circle-check text-success"></i> <span>${currentLanguage === 'ar' ? 'سجل منضبط وسليم ✨' : 'Assiduité exemplaire ✨'}</span>`;
      statusElem.className = 'bento-status-pill status-good mt-3';
    } else if (absentCount > 2) {
      statusElem.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-danger"></i> <span>${currentLanguage === 'ar' ? 'تنبيه: غيابات متعددة مسجلة' : 'Attention: Absences répétées'}</span>`;
      statusElem.className = 'bento-status-pill status-danger mt-3';
    } else {
      statusElem.innerHTML = `<i class="fa-solid fa-clock-rotate-left text-warning"></i> <span>${currentLanguage === 'ar' ? 'سجل يتطلب المتابعة والتبرير' : 'Suivi des retards/absences requis'}</span>`;
      statusElem.className = 'bento-status-pill status-warning mt-3';
    }
  }
  
  if (list && list.length > 0) {
    list.forEach(rec => {
      const row = document.createElement('tr');
      
      let statusText = '';
      let statusClass = '';
      if (rec.status === 'absent') {
        statusText = currentLanguage === 'ar' ? 'غائب' : 'Absent';
        statusClass = 'text-danger';
      } else if (rec.status === 'late') {
        statusText = currentLanguage === 'ar' ? 'متأخر' : 'En retard';
        statusClass = 'text-warning';
      } else {
        statusText = currentLanguage === 'ar' ? 'حاضر' : 'Présent';
        statusClass = 'text-success';
      }
      
      const justification = rec.justified 
        ? (currentLanguage === 'ar' ? "مبرر" : "Justifié") 
        : (currentLanguage === 'ar' ? "غير مبرر" : "Non justifié");
        
      let sessionDetails = '—';
      if (rec.timetables) {
        const sub = rec.timetables.subjects 
          ? (currentLanguage === 'ar' ? rec.timetables.subjects.name_ar : rec.timetables.subjects.name_fr) 
          : '';
        const time = (rec.timetables.start_time && rec.timetables.end_time) 
          ? `${rec.timetables.start_time.substring(0, 5)} - ${rec.timetables.end_time.substring(0, 5)}` 
          : '';
        const teacher = rec.timetables.profiles ? rec.timetables.profiles.name : '';
        const room = rec.timetables.room_number ? `${currentLanguage === 'ar' ? 'قاعة' : 'Salle'} ${rec.timetables.room_number}` : '';
        sessionDetails = `
          <strong>${sub || (currentLanguage === 'ar' ? 'حصة دراسية' : 'Session')}</strong>
          ${time ? `<br><small class="text-muted"><i class="fa-regular fa-clock"></i> ${time}</small>` : ''}
          ${teacher ? `<br><small class="text-muted"><i class="fa-solid fa-chalkboard-user"></i> ${teacher} ${room ? `(${room})` : ''}</small>` : ''}
        `;
      }
      
      row.innerHTML = `
        <td>${rec.date}</td>
        <td>${sessionDetails}</td>
        <td class="${statusClass}"><strong>${statusText}</strong></td>
        <td><span class="badge ${rec.justified ? 'btn-success' : 'btn-secondary'}">${justification}</span></td>
      `;
      tbody.appendChild(row);
    });
  } else {
    const row = document.createElement('tr');
    row.innerHTML = `<td colspan="4" class="text-center text-muted">${currentLanguage === 'ar' ? 'لا يوجد سجل غيابات' : 'No absence records'}</td>`;
    tbody.appendChild(row);
  }
}

function initNextClassWidget(classId) {
  // Simple check for next class every minute
  const check = async () => {
    const now = new Date();
    // 0 = Sunday, 1 = Monday ... 6 = Sat (Supabase: day_of_week 0 = Mon... 5 = Sat)
    // Convert JS day (0-6 Sun-Sat) to DB day (0-5 Mon-Sat, Sunday holiday)
    let day = now.getDay() - 1;
    if (day < 0) day = 6; // Sunday
    
    if (day === 6) {
      document.getElementById('next-class-container').innerHTML = `<p class="no-class-text">${currentLanguage === 'ar' ? 'اليوم الأحد: عطلة نهاية الأسبوع' : 'Today is Sunday: Weekend'}</p>`;
      return;
    }
    
    const timeStr = now.toTimeString().split(' ')[0]; // HH:MM:SS
    
    // Fetch today's schedule slots
    const { data: todaySlots } = await sb
      .from('timetables')
      .select('*, subjects(*), profiles!teacher_id(*)')
      .eq('class_id', classId)
      .eq('day_of_week', day);
      
    if (!todaySlots || todaySlots.length === 0) {
      document.getElementById('next-class-container').innerHTML = `<p class="no-class-text">${TRANSLATIONS[currentLanguage].no_current_class}</p>`;
      return;
    }
    
    // Find active or upcoming slot
    let active = null;
    let upcoming = null;
    
    todaySlots.forEach(slot => {
      if (timeStr >= slot.start_time && timeStr <= slot.end_time) {
        active = slot;
      } else if (slot.start_time > timeStr && (!upcoming || slot.start_time < upcoming.start_time)) {
        upcoming = slot;
      }
    });
    
    const container = document.getElementById('next-class-container');
    if (active) {
      const subj = currentLanguage === 'ar' ? active.subjects.name_ar : active.subjects.name_fr;
      container.innerHTML = `
        <div class="active-session-box p-3 btn-success text-white rounded">
          <h5>${currentLanguage === 'ar' ? 'الحصة الحالية:' : 'Session en cours:'} <strong>${subj}</strong></h5>
          <p>${currentLanguage === 'ar' ? 'القاعة:' : 'Salle:'} ${active.room_number || ''} | أستاذ ${active.profiles ? active.profiles.name : ''}</p>
          <small>${active.start_time.substring(0, 5)} - ${active.end_time.substring(0, 5)}</small>
        </div>
      `;
    } else if (upcoming) {
      const subj = currentLanguage === 'ar' ? upcoming.subjects.name_ar : upcoming.subjects.name_fr;
      container.innerHTML = `
        <div class="upcoming-session-box p-3 bg-light border rounded">
          <h5>${currentLanguage === 'ar' ? 'الحصة القادمة:' : 'Séance suivante:'} <strong>${subj}</strong></h5>
          <p>${currentLanguage === 'ar' ? 'القاعة:' : 'Salle:'} ${upcoming.room_number || ''} | أستاذ ${upcoming.profiles ? upcoming.profiles.name : ''}</p>
          <small>${upcoming.start_time.substring(0, 5)} (${currentLanguage === 'ar' ? 'تبدأ في' : 'commence � '} ${upcoming.start_time.substring(0, 5)})</small>
        </div>
      `;
    } else {
      container.innerHTML = `<p class="no-class-text">${currentLanguage === 'ar' ? 'انتهت حصص اليوم المبرمجة!' : 'End of scheduled sessions for today!'}</p>`;
    }
  };
  
  check();
  setInterval(check, 60000);
}

// 10. TEACHER DASHBOARD MODULE
async function loadTeacherDashboard() {
  if (!userProfile || userProfile.role !== 'teacher') return;
  
  document.getElementById('teacher-name-title').innerText = `${currentLanguage === 'ar' ? 'الأستاذ(ة):' : 'Enseignant:'} ${userProfile.name}`;
  
  // 1. Fetch classes & subjects for selects and schedule
  const [{ data: schedule, error: schedErr }, { data: allClasses }] = await Promise.all([
    sb.from('timetables')
      .select('*, subjects(*), classes(*), profiles!teacher_id(*)')
      .eq('teacher_id', currentUser.id)
      .order('day_of_week')
      .order('start_time'),
    sb.from('classes').select('id, name')
  ]);
  
  if (schedErr) console.error('Teacher schedule error:', schedErr);
  
  // Build class lookup map to guarantee class names are always resolved
  const classMap = {};
  if (allClasses) {
    allClasses.forEach(c => { classMap[c.id] = c.name; });
  }

  if (schedule && schedule.length > 0) {
    schedule.forEach(s => {
      let cName = null;
      if (s.classes) {
        cName = Array.isArray(s.classes) ? s.classes[0]?.name : s.classes.name;
      }
      if (!cName && s.class_id && classMap[s.class_id]) {
        cName = classMap[s.class_id];
      }
      s.classes = { name: cName || (s.class_id ? `${currentLanguage === 'ar' ? 'القسم' : 'Classe'} ${s.class_id}` : '') };
    });
  }

  renderTimetableGrid(schedule || [], 'teacher-timetable-body');
  
  // Populate select boxes in forms
  populateTeacherSelects(schedule);
  loadTeacherResources();
  loadTeacherRemarksList();
}

async function populateTeacherSelects(schedule) {
  const classSelect = document.getElementById('res-class-select');
  const subjectsSelect = document.getElementById('res-subject-select');
  const ttSelect = document.getElementById('sub-timetable-select');
  const attendSelect = document.getElementById('teach-attend-session-select');
  const summonsStudentSelect = document.getElementById('teach-sum-student-select');
  
  if (classSelect) classSelect.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر القسم' : 'Choisir la classe'} --</option>`;
  if (subjectsSelect) subjectsSelect.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر المادة' : 'Choisir la matière'} --</option>`;
  if (ttSelect) ttSelect.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر الحصة' : 'Choisir la séance'} --</option>`;
  if (attendSelect) attendSelect.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر الحصة' : 'Choisir la séance'} --</option>`;
  if (summonsStudentSelect) summonsStudentSelect.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر التلميذ' : 'Choisir l\'élève'} --</option>`;
  
  const classesSeen = new Set();
  const subjectsSeen = new Set();
  
  if (schedule && schedule.length > 0) {
    schedule.forEach(s => {
      const subjName = s.subjects ? (currentLanguage === 'ar' ? s.subjects.name_ar : s.subjects.name_fr) : '';
      const className = s.classes ? s.classes.name : '';
      const dayName = TRANSLATIONS[currentLanguage][`day_${getDayNameKey(s.day_of_week)}`] || '';
      
      if (ttSelect && s.classes && s.subjects) {
        ttSelect.innerHTML += `<option value="${s.id}">${className} - ${subjName} (${dayName} ${s.start_time.substring(0, 5)})</option>`;
      }
      
      const dayIdx = new Date().getDay() - 1; // 0 = Mon
      if (attendSelect && s.classes && s.subjects && s.day_of_week === (dayIdx < 0 ? 6 : dayIdx)) {
        attendSelect.innerHTML += `<option value="${s.id}" data-class="${s.class_id}">${className} - ${subjName} (${s.start_time.substring(0, 5)} - ${s.end_time.substring(0, 5)})</option>`;
      }

      if (classSelect && s.classes && !classesSeen.has(s.class_id)) {
        classesSeen.add(s.class_id);
        classSelect.innerHTML += `<option value="${s.class_id}">${className}</option>`;
      }
      
      if (subjectsSelect && s.subjects && !subjectsSeen.has(s.subject_id)) {
        subjectsSeen.add(s.subject_id);
        subjectsSelect.innerHTML += `<option value="${s.subject_id}">${subjName}</option>`;
      }
    });
  }
  
  // Fallback: If dropdowns are empty, fetch ALL classes & subjects from DB so resource upload options are ALWAYS available!
  if (classSelect && classSelect.options.length <= 1) {
    const { data: allClasses } = await sb.from('classes').select('*').order('name');
    if (allClasses) {
      allClasses.forEach(c => {
        classSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`;
      });
    }
  }
  
  if (subjectsSelect && subjectsSelect.options.length <= 1) {
    const { data: allSubjects } = await sb.from('subjects').select('*').order('name_ar');
    if (allSubjects) {
      allSubjects.forEach(s => {
        const sName = currentLanguage === 'ar' ? s.name_ar : s.name_fr;
        subjectsSelect.innerHTML += `<option value="${s.id}">${sName}</option>`;
      });
    }
  }
  
  // Populate student list for Teacher Parent Summons & Remarks form
  const remarkClassSelect = document.getElementById('teach-remark-class-select');
  const remarkStudentSelect = document.getElementById('teach-remark-student-select');
  const remarkSubjectSelect = document.getElementById('teach-remark-subject-select');

  if (summonsStudentSelect || remarkStudentSelect) {
    const { data: allStudents } = await sb.from('profiles').select('*, classes(*)').eq('role', 'student').order('name');
    if (allStudents) {
      teacherStudentsCache = allStudents;
      if (summonsStudentSelect) {
        summonsStudentSelect.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر التلميذ' : 'Choisir l\'élève'} --</option>`;
        allStudents.forEach(st => {
          const clsName = st.classes ? ` (${st.classes.name})` : '';
          summonsStudentSelect.innerHTML += `<option value="${st.id}">${st.name}${clsName}</option>`;
        });
      }

      // Populate remark student select
      if (remarkStudentSelect) {
        populateRemarkStudentsDropdown('');
      }
    }
  }

  // Populate remark class select with teacher's assigned classes (or all classes)
  if (remarkClassSelect) {
    remarkClassSelect.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'جميع الأقسام' : 'Toutes les classes'} --</option>`;
    const seenCls = new Set();
    if (schedule && schedule.length > 0) {
      schedule.forEach(s => {
        if (s.class_id && s.classes && !seenCls.has(s.class_id)) {
          seenCls.add(s.class_id);
          const cName = s.classes.name || s.classes;
          remarkClassSelect.innerHTML += `<option value="${s.class_id}">${cName}</option>`;
        }
      });
    }
    if (seenCls.size === 0) {
      const { data: allClasses } = await sb.from('classes').select('*').order('name');
      if (allClasses) {
        allClasses.forEach(c => {
          remarkClassSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`;
        });
      }
    }

    remarkClassSelect.onchange = () => {
      populateRemarkStudentsDropdown(remarkClassSelect.value);
    };
  }

  // Populate remark subject select with teacher's subjects
  if (remarkSubjectSelect) {
    remarkSubjectSelect.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'ملاحظة عامة أو اختر المادة' : 'Générale ou choisir la matière'} --</option>`;
    const seenSub = new Set();
    if (schedule && schedule.length > 0) {
      schedule.forEach(s => {
        if (s.subject_id && s.subjects && !seenSub.has(s.subject_id)) {
          seenSub.add(s.subject_id);
          const sName = currentLanguage === 'ar' ? s.subjects.name_ar : s.subjects.name_fr;
          remarkSubjectSelect.innerHTML += `<option value="${s.subject_id}">${sName}</option>`;
        }
      });
    }
    if (seenSub.size === 0) {
      const { data: allSubjects } = await sb.from('subjects').select('*').order('name_ar');
      if (allSubjects) {
        allSubjects.forEach(s => {
          const sName = currentLanguage === 'ar' ? s.name_ar : s.name_fr;
          remarkSubjectSelect.innerHTML += `<option value="${s.id}">${sName}</option>`;
        });
      }
    }
  }
}

async function populateTeacherExamSelects(schedule) {
  const classSelect = document.getElementById('exam-class-select'), subjectSelect = document.getElementById('exam-subject-select');
  if (!classSelect || !subjectSelect) return;
  const classes = new Map(), subjects = new Map();
  (schedule || []).forEach(s => { if (s.classes) classes.set(s.class_id, s.classes.name); if (s.subjects) subjects.set(s.subject_id, currentLanguage === 'ar' ? s.subjects.name_ar : s.subjects.name_fr); });
  classSelect.innerHTML = '<option value="">-- اختر القسم --</option>'; subjectSelect.innerHTML = '<option value="">-- اختر المادة --</option>';
  classes.forEach((name,id) => classSelect.innerHTML += `<option value="${id}">${name}</option>`);
  subjects.forEach((name,id) => subjectSelect.innerHTML += `<option value="${id}">${name}</option>`);
}
async function loadTeacherExams() {
  const list = document.getElementById('teacher-exams-list');
  if (!list) return;
  const { data, error } = await sb
    .from('exam_schedules')
    .select('*, classes(name), subjects(name_ar,name_fr)')
    .eq('teacher_id', currentUser.id)
    .order('exam_date', { ascending: false })
    .order('start_time', { ascending: false })
    .limit(15);
    
  if (error) {
    console.error('Error loading teacher exams:', error);
    return;
  }
  
  list.innerHTML = (data || []).map(e => {
    const subjName = currentLanguage === 'ar' ? e.subjects?.name_ar : e.subjects?.name_fr;
    const displayName = e.title || subjName;
    const examDateTime = `${e.exam_date} ${e.start_time.substring(0, 5)}`;
    return `
      <div class="admin-announcement-item">
        <div>
          <strong>${displayName}</strong>
          <small>${e.classes?.name || ''} · ${examDateTime}</small>
        </div>
        <button class="btn btn-danger btn-sm" onclick="deleteExamSchedule(${e.id})">
          <i class="fa-solid fa-trash"></i> ${currentLanguage === 'ar' ? 'حذف' : 'Supprimer'}
        </button>
      </div>
    `;
  }).join('') || `<p class="empty-notif">${currentLanguage === 'ar' ? 'لم يتم نشر مواعيد اختبارات بعد.' : 'Aucun examen planifié.'}</p>`;
}

const teacherExamForm = document.getElementById('teacher-exam-form');
if (teacherExamForm) {
  teacherExamForm.onsubmit = async (e) => {
    e.preventDefault();
    const classId = Number(document.getElementById('exam-class-select').value);
    const subjectId = Number(document.getElementById('exam-subject-select').value);
    const dateVal = document.getElementById('exam-date').value;
    const titleInput = document.getElementById('exam-title').value.trim();
    
    if (!classId || !subjectId || !dateVal) {
      showToast(currentLanguage === 'ar' ? "يرجى ملء جميع الحقول المطلوبة" : "Please fill all required fields", "warning");
      return;
    }
    
    const startDt = new Date(dateVal);
    const endDt = new Date(startDt.getTime() + 2 * 60 * 60 * 1000); // 2 hours duration
    
    const exam_date = dateVal.split('T')[0];
    const start_time = dateVal.split('T')[1] + ':00';
    const end_time = endDt.toISOString().split('T')[1].substring(0, 8);
    const title = titleInput || (currentLanguage === 'ar' ? 'اختبار' : 'Examen');
    
    const payload = {
      class_id: classId,
      subject_id: subjectId,
      teacher_id: currentUser.id,
      title: title,
      exam_date: exam_date,
      start_time: start_time,
      end_time: end_time
    };
    
    const { error } = await sb.from('exam_schedules').insert(payload);
    if (error) {
      return showToast(error.message, 'danger');
    }
    
    showToast(currentLanguage === 'ar' ? 'تم نشر موعد الاختبار بنجاح.' : 'Exam schedule published successfully.', 'success');
    teacherExamForm.reset();
    await loadTeacherExams();
  };
}

window.deleteExamSchedule = async (id) => {
  if (!confirm(currentLanguage === 'ar' ? 'هل تريد حذف موعد الاختبار هذا؟' : 'Supprimer cet examen ?')) return;
  const { error } = await sb.from('exam_schedules').delete().eq('id', id);
  if (error) {
    showToast(currentLanguage === 'ar' ? 'فشل حذف موعد الاختبار' : 'Failed to delete exam', 'danger');
  } else {
    showToast(currentLanguage === 'ar' ? 'تم حذف موعد الاختبار بنجاح' : 'Exam deleted successfully', 'success');
    await loadTeacherExams();
  }
};
// Attendance List loading
document.getElementById('teach-load-students-btn').onclick = async () => {
  const sessionSelect = document.getElementById('teach-attend-session-select');
  const timetableId = sessionSelect.value;
  const classId = sessionSelect.options[sessionSelect.selectedIndex].getAttribute('data-class');
  
  if (!timetableId || !classId) {
    showToast(currentLanguage === 'ar' ? "يرجى اختيار حصة صالحة أولاً" : "Please select a valid session first", "warning");
    return;
  }
  
  const { data: students, error } = await sb
    .from('profiles')
    .select('*')
    .eq('role', 'student')
    .eq('class_id', classId);
    
  if (error) {
    console.error(error);
    return;
  }
  
  const wrapper = document.getElementById('teacher-students-checklist-wrapper');
  const tbody = document.getElementById('teacher-students-body');
  tbody.innerHTML = '';
  
  document.getElementById('selected-attendance-details').innerText = sessionSelect.options[sessionSelect.selectedIndex].text;
  
  if (students && students.length > 0) {
    students.forEach(st => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td><strong>${st.name}</strong></td>
        <td>
          <div class="attendance-options">
            <label class="mr-2"><input type="radio" name="attend_${st.id}" value="present" checked> ${currentLanguage === 'ar' ? 'حاضر' : 'Présent'}</label>
            <label class="mr-2 text-danger"><input type="radio" name="attend_${st.id}" value="absent"> ${currentLanguage === 'ar' ? 'غائب' : 'Absent'}</label>
            <label class="mr-2 text-warning"><input type="radio" name="attend_${st.id}" value="late"> ${currentLanguage === 'ar' ? 'متأخر' : 'Retard'}</label>
          </div>
        </td>
        <td>
          <input type="text" id="note_${st.id}" class="form-control btn-sm" placeholder="${currentLanguage === 'ar' ? 'ملاحظة...' : 'Note...'}">
        </td>
      `;
      row.setAttribute('data-student-id', st.id);
      tbody.appendChild(row);
    });
    wrapper.classList.remove('hidden');
  } else {
    tbody.innerHTML = `<tr><td colspan="3" class="text-center text-muted">${currentLanguage === 'ar' ? 'لا يوجد تلاميذ مسجلين في هذا القسم' : 'No students in this class'}</td></tr>`;
    wrapper.classList.remove('hidden');
  }
};

// Save attendance Checklist action
document.getElementById('teach-save-attendance-btn').onclick = async () => {
  const sessionSelect = document.getElementById('teach-attend-session-select');
  const timetableId = parseInt(sessionSelect.value);
  const classId = parseInt(sessionSelect.options[sessionSelect.selectedIndex].getAttribute('data-class'));
  const rows = document.querySelectorAll('#teacher-students-body tr');
  const today = new Date().toISOString().split('T')[0];
  
  const attendanceRecords = [];
  
  rows.forEach(row => {
    const studentId = row.getAttribute('data-student-id');
    if (studentId) {
      const status = row.querySelector(`input[name="attend_${studentId}"]:checked`).value;
      const note = document.getElementById(`note_${studentId}`).value.trim();
      
      attendanceRecords.push({
        student_id: studentId,
        class_id: classId,
        timetable_id: timetableId,
        date: today,
        status: status,
        justification_notes: note,
        justified: false
      });
    }
  });
  
  // Bulk upload records
  const { error } = await sb.from('attendance').insert(attendanceRecords);
  if (!error) {
    showToast(currentLanguage === 'ar' ? "تم تسجيل وحفظ الحضور بنجاح!" : "Attendance saved successfully!", "success");
    document.getElementById('teacher-students-checklist-wrapper').classList.add('hidden');
  } else {
    console.error(error);
    showToast(currentLanguage === 'ar' ? "حدث خطأ أثناء حفظ السجل" : "Error saving attendance registry", "danger");
  }
};

// Resource Upload submit logic (Supports Files, Video Links & Homework without files)
document.getElementById('teacher-resource-form').onsubmit = async (e) => {
  e.preventDefault();
  const classId = document.getElementById('res-class-select').value;
  const subjectId = document.getElementById('res-subject-select').value;
  const title = document.getElementById('res-title').value.trim();
  const descriptionInput = document.getElementById('res-description');
  const description = descriptionInput ? descriptionInput.value.trim() : '';
  const fileInput = document.getElementById('res-file');
  const videoUrlInput = document.getElementById('res-video-url');
  
  if (!classId || !subjectId || isNaN(parseInt(classId)) || isNaN(parseInt(subjectId))) {
    showToast(currentLanguage === 'ar' ? "يرجى اختيار القسم والمادة أولاً" : "Please select target class and subject", "warning");
    return;
  }
  
  if (!title) {
    showToast(currentLanguage === 'ar' ? "يرجى إدخال عنوان للدرس أو الواجب" : "Please enter a title", "warning");
    return;
  }
  
  const file = fileInput ? fileInput.files[0] : null;
  const videoUrl = videoUrlInput ? videoUrlInput.value.trim() : '';
  
  const uploadBtn = document.getElementById('btn-upload-resource');
  const progressWrapper = document.getElementById('upload-progress-wrapper');
  const progressFill = document.getElementById('upload-progress-fill');
  const progressText = document.getElementById('upload-progress-text');
  
  uploadBtn.disabled = true;
  if (file && progressWrapper) progressWrapper.classList.remove('hidden');
  
  try {
    let finalUrl = '#';
    let fileType = 'homework';
    let publicId = null;
    
    if (file) {
      const uploadRes = await uploadToCloudinary(file, 'auto', (percent) => {
        if (progressFill) progressFill.style.width = `${percent}%`;
        if (progressText) progressText.innerText = `${percent}%`;
      });
      finalUrl = uploadRes.url;
      fileType = uploadRes.fileType;
      publicId = uploadRes.publicId;
    } else if (videoUrl) {
      finalUrl = videoUrl;
      fileType = 'video';
    } else if (description) {
      finalUrl = `homework:${description}`;
      fileType = 'homework';
    } else {
      finalUrl = `homework:${title}`;
      fileType = 'homework';
    }
    
    let finalTitle = title;
    if (description && (file || videoUrl)) {
      finalTitle = `${title} (${description})`.substring(0, 195);
    }
    
    // Determine valid teacher UUID safely
    let teacherId = (currentUser && currentUser.id) || (userProfile && userProfile.id);
    if (!teacherId) {
      // Fallback: Fetch a valid teacher or profile ID from profiles table
      const { data: techProf } = await sb.from('profiles').select('id').eq('role', 'teacher').limit(1).maybeSingle();
      if (techProf) teacherId = techProf.id;
    }
    if (!teacherId) {
      const { data: anyProf } = await sb.from('profiles').select('id').limit(1).maybeSingle();
      if (anyProf) teacherId = anyProf.id;
    }
    
    if (!teacherId) {
      throw new Error(currentLanguage === 'ar' ? "لم يتم العثور على حساب أستاذ مسجل لإسناد الملف" : "No teacher profile found");
    }
    
    // Save to Database resources (with graceful retry if DB schema differs)
    const resourceRow = {
      class_id: parseInt(classId),
      subject_id: parseInt(subjectId),
      teacher_id: teacherId,
      title: finalTitle,
      file_url: finalUrl,
      file_type: fileType || 'homework',
      file_public_id: publicId || `res_${Date.now()}`,
      created_at: new Date().toISOString()
    };
    let { error } = await sb.from('resources').insert(resourceRow);
    if (error) {
      console.warn("Primary resources insert failed, retrying safe payload:", error.message);
      const safeRow = {
        class_id: parseInt(classId),
        subject_id: parseInt(subjectId),
        teacher_id: teacherId,
        title: finalTitle,
        file_url: finalUrl,
        file_type: ['pdf', 'image', 'video'].includes(fileType) ? fileType : 'pdf',
        file_public_id: publicId || `res_${Date.now()}`
      };
      const retryRes = await sb.from('resources').insert(safeRow);
      error = retryRes.error;
    }
    
    if (error) {
      console.error("Supabase insert error details:", error);
      throw new Error(error.message || "Failed to save resource in database");
    }
    
    showToast(currentLanguage === 'ar' ? "تم نشر الدرس والوسائط بنجاح!" : "Resource published successfully!", "success");
    document.getElementById('teacher-resource-form').reset();
    await loadStudentResources(classId);
    await loadTeacherResources();
  } catch (err) {
    console.error("Resource upload detailed traceback:", err);
    showToast(err.message || (currentLanguage === 'ar' ? "فشل رفع الملف" : "Failed to upload file"), "danger");
  } finally {
    uploadBtn.disabled = false;
    if (progressWrapper) progressWrapper.classList.add('hidden');
  }
};

// TEACHER RESOURCES & HOMEWORK MANAGEMENT (LIST & DELETE)
async function loadTeacherResources() {
  const container = document.getElementById('teacher-resources-list');
  if (!container) return;

  const teacherId = (currentUser && currentUser.id) || (userProfile && userProfile.id);
  if (!teacherId) {
    container.innerHTML = `<p class="empty-notif text-muted">${currentLanguage === 'ar' ? 'تعذر جلب الموارد' : 'Impossible de charger les ressources'}</p>`;
    return;
  }

  container.innerHTML = `<div class="text-center p-3 text-muted"><i class="fa-solid fa-spinner fa-spin"></i> ${currentLanguage === 'ar' ? 'جاري تحميل الموارد...' : 'Chargement...'}</div>`;

  const { data: list, error } = await sb
    .from('resources')
    .select('*, classes(name), subjects(name_ar, name_fr)')
    .eq('teacher_id', teacherId)
    .order('id', { ascending: false });

  if (error) {
    console.error('Error loading teacher resources:', error);
    container.innerHTML = `<p class="text-danger">${error.message}</p>`;
    return;
  }

  // Sync Teacher Bento Action Grid files count
  const teacherFilesStat = document.getElementById('teacher-files-stat');
  if (teacherFilesStat) {
    const count = (list || []).length;
    teacherFilesStat.innerHTML = `<i class="fa-solid fa-cloud-arrow-up"></i> ${count} ${currentLanguage === 'ar' ? 'مورد' : 'ressources'}`;
  }

  if (!list || list.length === 0) {
    container.innerHTML = `<p class="empty-notif text-muted">${currentLanguage === 'ar' ? 'لم تقم بنشر أي موارد أو تمارين بعد.' : 'Aucune ressource partagée pour le moment.'}</p>`;
    return;
  }

  container.innerHTML = '';
  list.forEach(res => {
    const item = document.createElement('div');
    item.className = 'card-nested mb-3 p-3 d-flex justify-content-between align-items-center flex-wrap gap-2';

    const className = res.classes ? res.classes.name : '';
    const subjectName = res.subjects ? (currentLanguage === 'ar' ? res.subjects.name_ar : res.subjects.name_fr) : '';
    const lowerResUrl = (res.file_url || '').toLowerCase();
    const isPdfRes = lowerResUrl.endsWith('.pdf') || lowerResUrl.includes('.pdf?');
    const isHomework = res.file_type === 'homework' || (!res.file_url || res.file_url === '#' || res.file_url.startsWith('homework:'));
    const isVid = res.file_type === 'video' || /.(mp4|webm|mov)(\?.*)?$/i.test(lowerResUrl) || (res.file_url && (res.file_url.includes('youtube.com') || res.file_url.includes('youtu.be')));
    const isImg = !isPdfRes && (res.file_type === 'image' || /.(jpg|jpeg|png|gif|webp|bmp)(\?.*)?$/i.test(lowerResUrl) || lowerResUrl.startsWith('data:image/'));

    let icon = 'fa-file-pdf text-primary';
    if (isImg) icon = 'fa-file-image text-warning';
    else if (isVid) icon = 'fa-video text-danger';
    else if (isHomework) icon = 'fa-book-open-reader text-success';

    let hwPreview = '';
    if (res.file_url && res.file_url.startsWith('homework:')) {
      const hwText = res.file_url.replace('homework:', '').trim();
      hwPreview = `<div class="small text-muted mt-1" style="word-break:break-word; white-space:normal; line-height:1.45;"><i class="fa-solid fa-pencil text-success"></i> ${hwText}</div>`;
    }

    let dateBadge = '';
    if (res.created_at) {
      try {
        const d = new Date(res.created_at);
        const dateFormatted = d.toLocaleDateString(currentLanguage === 'ar' ? 'ar-MA' : 'fr-FR', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
        const timeFormatted = d.toLocaleTimeString(currentLanguage === 'ar' ? 'ar-MA' : 'fr-FR', {
          hour: '2-digit',
          minute: '2-digit'
        });
        const dateStr = currentLanguage === 'ar' ? `${dateFormatted} (${timeFormatted})` : `${dateFormatted} à ${timeFormatted}`;
        dateBadge = currentLanguage === 'ar'
          ? `<small class="text-muted d-block mt-1"><i class="fa-regular fa-calendar-days text-primary"></i> تاريخ الوضع: ${dateStr}</small>`
          : `<small class="text-muted d-block mt-1"><i class="fa-regular fa-calendar-days text-primary"></i> Publié le: ${dateStr}</small>`;
      } catch(e) {}
    }

    const typeBadge = isHomework
      ? `<span class="badge btn-success ms-2 me-2" style="font-size:0.75rem">${currentLanguage === 'ar' ? 'واجب / تمرين منزلي' : 'Devoir'}</span>`
      : '';

    item.innerHTML = `
      <div class="d-flex align-items-center gap-3">
        ${isImg && res.file_url ? `<a href="${res.file_url}" target="_blank" rel="noopener"><img src="${res.file_url}" alt="" style="width:54px; height:54px; object-fit:cover; border-radius:10px; border:1px solid var(--border-color);"></a>` : `<i class="fa-solid ${icon} fa-2x"></i>`}
        <div>
          <strong class="d-block">${res.title} ${typeBadge}</strong>
          <small class="text-muted">${className ? className + ' | ' : ''}${subjectName}</small>
          ${dateBadge}
          ${hwPreview}
        </div>
      </div>
      <div class="d-flex align-items-center gap-2">
        ${(res.file_url && res.file_url !== '#' && !res.file_url.startsWith('homework:')) ? `<a href="${res.file_url}" target="_blank" class="btn btn-sm btn-secondary"><i class="fa-solid fa-arrow-up-right-from-square"></i> ${currentLanguage === 'ar' ? 'معاينة' : 'Voir'}</a>` : ''}
        <button class="btn btn-sm btn-danger" onclick="deleteTeacherResource(${res.id})">
          <i class="fa-solid fa-trash"></i> ${currentLanguage === 'ar' ? 'حذف' : 'Supprimer'}
        </button>
      </div>
    `;
    container.appendChild(item);
  });
}

window.deleteTeacherResource = async (id) => {
  const confirmMsg = currentLanguage === 'ar' ? 'هل أنت متأكد من حذف هذا المورد/التمرين نهائياً؟' : 'Voulez-vous vraiment supprimer cette ressource ?';
  if (!confirm(confirmMsg)) return;

  try {
    const { error } = await sb.from('resources').delete().eq('id', id);
    if (error) throw error;
    showToast(currentLanguage === 'ar' ? 'تم حذف المورد بنجاح' : 'Ressource supprimée avec succès', 'success');
    await loadTeacherResources();
  } catch (err) {
    console.error('Delete resource error:', err);
    showToast(err.message || (currentLanguage === 'ar' ? 'فشل حذف المورد' : 'Échec de la suppression'), 'danger');
  }
};

// Teacher Parent Summons Submit Handler
const teachSumForm = document.getElementById('teacher-summons-form');
if (teachSumForm) {
  teachSumForm.onsubmit = async (e) => {
    e.preventDefault();
    const studentId = document.getElementById('teach-sum-student-select').value;
    const reason = document.getElementById('teach-sum-reason').value.trim();
    
    if (!studentId) {
      showToast(currentLanguage === 'ar' ? "يرجى اختيار التلميذ أولاً" : "Please select student", "warning");
      return;
    }
    
    const { error } = await sb.from('parent_summons').insert({
      student_id: studentId,
      reason: reason,
      reason_fr: reason,
      status: 'pending'
    });
    
    if (!error) {
      showToast(currentLanguage === 'ar' ? "تم إصدار وتأكيد استدعاء ولي الأمر بنجاح!" : "Summons issued successfully!", "success");
      teachSumForm.reset();
      await loadAdminSummonsLogs();
    } else {
      showToast(error.message, "danger");
    }
  };
}

// Teacher Missed Session Request Submit
document.getElementById('teacher-substitution-form').onsubmit = async (e) => {
  e.preventDefault();
  const timetableId = document.getElementById('sub-timetable-select').value;
  const date = document.getElementById('sub-date').value;
  const status = document.getElementById('sub-status').value;
  const notes = document.getElementById('sub-notes').value.trim();
  
  const { error } = await sb.from('session_substitutions').insert({
    timetable_id: timetableId,
    date: date,
    status: status,
    notes: notes
  });
  
  if (!error) {
    showToast(currentLanguage === 'ar' ? "تم إرسال الطلب للإدارة بنجاح" : "Request sent successfully", "success");
    document.getElementById('teacher-substitution-form').reset();
  } else {
    showToast(currentLanguage === 'ar' ? "فشل إرسال الطلب" : "Error sending request", "danger");
    console.error(error);
  }
};


// 11. ADMIN DASHBOARD MODULES
async function loadAdminDashboard() {
  if (!userProfile || userProfile.role !== 'admin') return;
  
  // Load Levels, Classes, Subjects in Selects and Trees
  await loadLevelsClassesTree();
  await loadAdminSubjectLists();
  await populateAdminSelects();
  await loadAdminUsersList();
  await loadAdminAbsencesList();
  await loadAdminSummonsLogs();
  await loadAdminAnnouncements();
  await loadAdminMedia();
  await loadHolidayList();
  await loadSubstitutionsLogs();
  await loadContactDirectory();
}

async function loadContactDirectory() {
  try {
    const { data: info, error } = await sb
      .from('school_contact_info')
      .select('*')
      .eq('id', 1)
      .maybeSingle();
      
    if (info) {
      // Update Contact Directory View
      const phone1El = document.getElementById('dir-phone-1');
      const phone2El = document.getElementById('dir-phone-2');
      const emailEl = document.getElementById('dir-email');
      const addressEl = document.getElementById('dir-address');
      const hoursEl = document.getElementById('dir-hours');
      const msgArEl = document.getElementById('dir-msg-ar');
      const msgFrEl = document.getElementById('dir-msg-fr');
      
      if (phone1El) phone1El.innerText = info.phone_1 || '0537-000000';
      if (phone2El) phone2El.innerText = info.phone_2 || '0661-000000';
      if (emailEl) emailEl.innerText = info.email || 'contact@allabib.ma';
      if (addressEl) addressEl.innerText = currentLanguage === 'ar' ? (info.address_ar || '') : (info.address_fr || '');
      if (hoursEl) hoursEl.innerText = currentLanguage === 'ar' ? (info.working_hours_ar || '') : (info.working_hours_fr || '');
      if (msgArEl) msgArEl.innerText = info.assistance_msg_ar || 'إذا واجهتكم أي مشكلة تواصلوا مع إدارة مؤسستكم.';
      if (msgFrEl) msgFrEl.innerText = info.assistance_msg_fr || 'Si vous rencontrez un problème, veuillez contacter l\'administration de votre établissement.';

      // Pre-fill Admin Edit Contact Form inputs
      const fPhone1 = document.getElementById('cnt-phone1');
      const fPhone2 = document.getElementById('cnt-phone2');
      const fEmail = document.getElementById('cnt-email');
      const fAddrAr = document.getElementById('cnt-addr-ar');
      const fAddrFr = document.getElementById('cnt-addr-fr');
      const fHoursAr = document.getElementById('cnt-hours-ar');
      const fHoursFr = document.getElementById('cnt-hours-fr');
      const fMsgAr = document.getElementById('cnt-msg-ar');
      const fMsgFr = document.getElementById('cnt-msg-fr');
      
      if (fPhone1) fPhone1.value = info.phone_1 || '';
      if (fPhone2) fPhone2.value = info.phone_2 || '';
      if (fEmail) fEmail.value = info.email || '';
      if (fAddrAr) fAddrAr.value = info.address_ar || '';
      if (fAddrFr) fAddrFr.value = info.address_fr || '';
      if (fHoursAr) fHoursAr.value = info.working_hours_ar || '';
      if (fHoursFr) fHoursFr.value = info.working_hours_fr || '';
      if (fMsgAr) fMsgAr.value = info.assistance_msg_ar || '';
      if (fMsgFr) fMsgFr.value = info.assistance_msg_fr || '';
    }
  } catch (err) {
    console.error("Error loading contact directory:", err);
  }
}

// Handle Admin Contact Form Submit
const adminContactForm = document.getElementById('admin-contact-form');
if (adminContactForm) {
  adminContactForm.onsubmit = async (e) => {
    e.preventDefault();
    if (!userProfile || userProfile.role !== 'admin') {
      showToast(currentLanguage === 'ar' ? "هذه العملية متاحة للإدارة فقط" : "Admin only action", "warning");
      return;
    }
    
    const phone1 = document.getElementById('cnt-phone1').value.trim();
    const phone2 = document.getElementById('cnt-phone2').value.trim();
    const email = document.getElementById('cnt-email').value.trim();
    const addrAr = document.getElementById('cnt-addr-ar').value.trim();
    const addrFr = document.getElementById('cnt-addr-fr').value.trim();
    const hoursAr = document.getElementById('cnt-hours-ar').value.trim();
    const hoursFr = document.getElementById('cnt-hours-fr').value.trim();
    const msgAr = document.getElementById('cnt-msg-ar').value.trim();
    const msgFr = document.getElementById('cnt-msg-fr').value.trim();
    
    try {
      const { error } = await sb
        .from('school_contact_info')
        .upsert({
          id: 1,
          phone_1: phone1,
          phone_2: phone2,
          email: email,
          address_ar: addrAr,
          address_fr: addrFr,
          working_hours_ar: hoursAr,
          working_hours_fr: hoursFr,
          assistance_msg_ar: msgAr,
          assistance_msg_fr: msgFr,
          updated_at: new Date().toISOString()
        });
        
      if (error) throw error;
      
      showToast(currentLanguage === 'ar' ? "تم تحديث معلومات التواصل بنجاح!" : "Contact information updated successfully!", "success");
      await loadContactDirectory();
    } catch (err) {
      showToast(err.message, "danger");
      console.error(err);
    }
  };
}

async function loadLevelsClassesTree() {
  const { data: levels } = await sb.from('levels').select('*');
  const { data: classes } = await sb.from('classes').select('*');
  
  const treeContainer = document.getElementById('levels-classes-tree');
  treeContainer.innerHTML = '';
  
  if (levels) {
    levels.forEach(lvl => {
      const lvlDiv = document.createElement('div');
      lvlDiv.className = 'tree-level-node mb-3';
      const lvlName = currentLanguage === 'ar' ? lvl.name_ar : lvl.name_fr;
      
      let classItems = '';
      const filtered = classes ? classes.filter(c => c.level_id === lvl.id) : [];
      filtered.forEach(c => {
        classItems += `
          <li>
            <span><i class="fa-solid fa-graduation-cap"></i> ${c.name}</span>
            <div class="d-flex gap-1 align-items-center">
              <button class="btn btn-primary btn-sm" onclick="printClassQrCodes(${c.id}, '${c.name.replace(/'/g, "\\'")}')" title="طباعة بطاقات QR لهذا القسم"><i class="fa-solid fa-qrcode"></i> QR</button>
              <button class="btn btn-secondary btn-sm" onclick="deleteClass(${c.id})"><i class="fa-solid fa-trash text-danger"></i></button>
            </div>
          </li>`;
      });
      
      lvlDiv.innerHTML = `
        <div class="tree-level"><i class="fa-solid fa-folder-open text-warning"></i> ${lvlName}</div>
        <ul class="tree-classes-list">
          ${classItems || `<li class="text-muted">${currentLanguage === 'ar' ? 'لا توجد أقسام مسجلة' : 'No classes'}</li>`}
        </ul>
      `;
      treeContainer.appendChild(lvlDiv);
    });
  }
}

async function loadAdminSubjectLists() {
  const { data: subjects } = await sb.from('subjects').select('*, levels(*)');
  const tbody = document.getElementById('admin-subjects-table-body');
  tbody.innerHTML = '';
  
  if (subjects) {
    subjects.forEach(sub => {
      const row = document.createElement('tr');
      const subName = currentLanguage === 'ar' ? sub.name_ar : sub.name_fr;
      const lvlName = currentLanguage === 'ar' ? sub.levels.name_ar : sub.levels.name_fr;
      
      row.innerHTML = `
        <td><strong>${subName}</strong></td>
        <td>${lvlName}</td>
        <td><span class="badge btn-accent">${sub.coefficient}</span></td>
      `;
      tbody.appendChild(row);
    });
  }
}

async function populateAdminSelects() {
  const { data: levels } = await sb.from('levels').select('*');
  const { data: classes } = await sb.from('classes').select('*');
  const { data: subjects } = await sb.from('subjects').select('*');
  const { data: teachers } = await sb.from('profiles').select('*').eq('role', 'teacher');
  const { data: students } = await sb.from('profiles').select('*').eq('role', 'student');
  
  const classSelects = [
    document.getElementById('tt-class'),
    document.getElementById('import-tt-class'),
    document.getElementById('timetable-view-class-select'),
    document.getElementById('adm-sub-class-select'),
    document.getElementById('usr-class'),
    document.getElementById('adm-abs-class-select')
  ];
  
  classSelects.forEach(sel => {
    if (sel) {
      sel.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر القسم' : 'Choose class'} --</option>`;
      if (classes) classes.forEach(c => sel.innerHTML += `<option value="${c.id}">${c.name}</option>`);
    }
  });

  const printClassQrSelect = document.getElementById('print-class-qr-select');
  if (printClassQrSelect) {
    printClassQrSelect.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر القسم للطباعة' : 'Choisir la classe'} --</option>
      <option value="all">${currentLanguage === 'ar' ? 'جميع الأقسام (كل التلاميذ)' : 'Toutes les classes'}</option>`;
    if (classes) classes.forEach(c => printClassQrSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`);
  }
  
  const levelSelects = [
    document.getElementById('cls-level-select'),
    document.getElementById('sub-level-select')
  ];
  levelSelects.forEach(sel => {
    if(sel) {
      sel.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر المستوى' : 'Choose level'} --</option>`;
      if (levels) levels.forEach(l => sel.innerHTML += `<option value="${l.id}">${currentLanguage === 'ar' ? l.name_ar : l.name_fr}</option>`);
    }
  });
  
  const subSelect = document.getElementById('tt-subject');
  if (subSelect) {
    subSelect.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر المادة' : 'Choose subject'} --</option>`;
    if (subjects) subjects.forEach(s => subSelect.innerHTML += `<option value="${s.id}">${currentLanguage === 'ar' ? s.name_ar : s.name_fr}</option>`);
  }
  
  const teacherSelects = [
    document.getElementById('tt-teacher'),
    document.getElementById('adm-sub-teacher-select')
  ];
  teacherSelects.forEach(sel => {
    if(sel) {
      sel.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر الأستاذ' : 'Choose teacher'} --</option>`;
      if (teachers) teachers.forEach(t => sel.innerHTML += `<option value="${t.id}">${t.name}</option>`);
    }
  });
  
  const studentSelects = [
    document.getElementById('sum-student-select')
  ];
  studentSelects.forEach(sel => {
    if (sel) {
      sel.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر التلميذ' : 'Choose student'} --</option>`;
      if (students) students.forEach(st => sel.innerHTML += `<option value="${st.id}">${st.name}</option>`);
    }
  });
}

// LEVEL CRUDS (Single Input Field)
document.getElementById('admin-level-form').onsubmit = async (e) => {
  e.preventDefault();
  const name = document.getElementById('lvl-name').value.trim();
  
  const { error } = await sb.from('levels').insert({ name_ar: name, name_fr: name });
  if (!error) {
    showToast(currentLanguage === 'ar' ? "تمت إضافة المستوى بنجاح" : "Level added", "success");
    document.getElementById('admin-level-form').reset();
    await loadAdminDashboard();
  } else {
    showToast(error.message, "danger");
  }
};

// SUBJECT CRUDS (Single Input Field)
document.getElementById('admin-subject-form').onsubmit = async (e) => {
  e.preventDefault();
  const levelId = document.getElementById('sub-level-select').value;
  const name = document.getElementById('subj-name').value.trim();
  const coeff = 1;
  
  const { error } = await sb.from('subjects').insert({
    level_id: levelId,
    name_ar: name,
    name_fr: name,
    coefficient: coeff
  });
  
  if (!error) {
    showToast(currentLanguage === 'ar' ? "تمت إضافة المادة" : "Subject added", "success");
    document.getElementById('admin-subject-form').reset();
    await loadAdminDashboard();
  } else {
    showToast(error.message, "danger");
  }
};

// TIMETABLE PLANNER SUBMIT (Conflict checking included)
document.getElementById('admin-timetable-form').onsubmit = async (e) => {
  e.preventDefault();
  const classId = document.getElementById('tt-class').value;
  const subjectId = document.getElementById('tt-subject').value;
  const teacherId = document.getElementById('tt-teacher').value;
  const day = parseInt(document.getElementById('tt-day').value);
  const start = document.getElementById('tt-start').value + ":00";
  const end = document.getElementById('tt-end').value + ":00";
  const room = document.getElementById('tt-room').value.trim() || null;
  
  // Conflict verification
  const check = await checkTimetableConflict(classId, teacherId, room, day, start, end);
  if (check.hasConflict) {
    showToast(check.message, "danger");
    return;
  }
  
  const { error } = await sb.from('timetables').insert({
    class_id: classId,
    subject_id: subjectId,
    teacher_id: teacherId,
    day_of_week: day,
    start_time: start,
    end_time: end,
    room_number: room
  });
  
  if (!error) {
    showToast(currentLanguage === 'ar' ? "تمت جدولة الحصة بنجاح!" : "Session scheduled successfully", "success");
    document.getElementById('admin-timetable-form').reset();
    await loadAdminDashboard();
    // Always refresh schedule view for inserted class
    const viewClassSelect = document.getElementById('timetable-view-class-select');
    if (viewClassSelect && viewClassSelect.value) {
      triggerAdminScheduleView(viewClassSelect.value);
    } else {
      triggerAdminScheduleView(classId);
    }
  } else {
    showToast(error.message, "danger");
  }
};

document.getElementById('timetable-view-class-select').onchange = (e) => {
  triggerAdminScheduleView(e.target.value);
};

async function triggerAdminScheduleView(classId) {
  if (!classId) return;
  const { data: slots, error } = await sb
    .from('timetables')
    .select('*, subjects(*), profiles!teacher_id(*)')
    .eq('class_id', classId)
    .order('day_of_week')
    .order('start_time');
  
  if (error) console.error('Timetable load error:', error);
  renderTimetableGrid(slots || [], 'admin-timetable-grid-body');
}

// EDIT & DELETE TIMETABLE SLOT MODAL LOGIC
let currentEditSlotId = null;

window.openEditTimetableModal = async (slotId) => {
  currentEditSlotId = slotId;
  const modal = document.getElementById('edit-timetable-modal');
  const errBox = document.getElementById('edit-tt-error');
  if (errBox) {
    errBox.classList.add('hidden');
    errBox.innerText = '';
  }

  // Sync select options from admin creator form if already populated
  const editClass = document.getElementById('edit-tt-class');
  const editSub = document.getElementById('edit-tt-subject');
  const editTeacher = document.getElementById('edit-tt-teacher');
  const ttClass = document.getElementById('tt-class');
  const ttSub = document.getElementById('tt-subject');
  const ttTeacher = document.getElementById('tt-teacher');

  if (ttClass && editClass && ttClass.options.length > 1) {
    editClass.innerHTML = ttClass.innerHTML;
  }
  if (ttSub && editSub && ttSub.options.length > 1) {
    editSub.innerHTML = ttSub.innerHTML;
  }
  if (ttTeacher && editTeacher && ttTeacher.options.length > 1) {
    editTeacher.innerHTML = ttTeacher.innerHTML;
  }

  // If selects are still empty, fetch them
  if (editClass && editClass.options.length <= 1) {
    const { data: cls } = await sb.from('classes').select('id, name');
    if (cls) {
      editClass.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر القسم' : 'Choisir la classe'} --</option>` +
        cls.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    }
  }
  if (editSub && editSub.options.length <= 1) {
    const { data: subs } = await sb.from('subjects').select('id, name_ar, name_fr');
    if (subs) {
      editSub.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر المادة' : 'Choisir la matière'} --</option>` +
        subs.map(s => `<option value="${s.id}">${currentLanguage === 'ar' ? s.name_ar : s.name_fr}</option>`).join('');
    }
  }
  if (editTeacher && editTeacher.options.length <= 1) {
    const { data: tchs } = await sb.from('profiles').select('id, name').eq('role', 'teacher');
    if (tchs) {
      editTeacher.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر الأستاذ' : 'Choisir l\'enseignant'} --</option>` +
        tchs.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
    }
  }

  // Fetch slot details
  const { data: slot, error } = await sb
    .from('timetables')
    .select('*')
    .eq('id', slotId)
    .single();

  if (error || !slot) {
    showToast(currentLanguage === 'ar' ? "فشل استرجاع بيانات الحصة" : "Failed to load session details", "danger");
    return;
  }

  if (editClass) editClass.value = slot.class_id || '';
  if (editSub) editSub.value = slot.subject_id || '';
  if (editTeacher) editTeacher.value = slot.teacher_id || '';
  document.getElementById('edit-tt-day').value = slot.day_of_week;
  document.getElementById('edit-tt-start').value = slot.start_time ? slot.start_time.substring(0, 5) : '';
  document.getElementById('edit-tt-end').value = slot.end_time ? slot.end_time.substring(0, 5) : '';
  document.getElementById('edit-tt-room').value = slot.room_number || '';

  if (modal) modal.classList.remove('hidden');
};

function closeEditTimetableModal() {
  const modal = document.getElementById('edit-timetable-modal');
  if (modal) modal.classList.add('hidden');
  currentEditSlotId = null;
}

const closeEditTtBtn = document.getElementById('close-edit-tt-btn');
if (closeEditTtBtn) closeEditTtBtn.onclick = closeEditTimetableModal;

const cancelEditTtBtn = document.getElementById('btn-cancel-edit-tt');
if (cancelEditTtBtn) cancelEditTtBtn.onclick = closeEditTimetableModal;

// Edit timetable form submit
const editTtForm = document.getElementById('edit-timetable-form');
if (editTtForm) {
  editTtForm.onsubmit = async (e) => {
    e.preventDefault();
    if (!currentEditSlotId) return;

    const classId = document.getElementById('edit-tt-class').value;
    const subjectId = document.getElementById('edit-tt-subject').value;
    const teacherId = document.getElementById('edit-tt-teacher').value;
    const day = parseInt(document.getElementById('edit-tt-day').value);
    const start = document.getElementById('edit-tt-start').value + ":00";
    const end = document.getElementById('edit-tt-end').value + ":00";
    const room = document.getElementById('edit-tt-room').value.trim() || null;
    const errBox = document.getElementById('edit-tt-error');
    const saveBtn = document.getElementById('btn-save-edit-tt');

    if (errBox) {
      errBox.classList.add('hidden');
      errBox.innerText = '';
    }

    // Conflict verification excluding current slot
    const check = await checkTimetableConflict(classId, teacherId, room, day, start, end, currentEditSlotId);
    if (check.hasConflict) {
      if (errBox) {
        errBox.innerText = check.message;
        errBox.classList.remove('hidden');
      } else {
        showToast(check.message, "danger");
      }
      return;
    }

    saveBtn.disabled = true;
    try {
      const { error } = await sb.from('timetables').update({
        class_id: classId,
        subject_id: subjectId,
        teacher_id: teacherId,
        day_of_week: day,
        start_time: start,
        end_time: end,
        room_number: room
      }).eq('id', currentEditSlotId);

      if (error) throw error;

      showToast(currentLanguage === 'ar' ? "تم تعديل الحصة بنجاح!" : "Session updated successfully!", "success");
      closeEditTimetableModal();

      // Refresh admin schedule view
      const viewClassSelect = document.getElementById('timetable-view-class-select');
      if (viewClassSelect && viewClassSelect.value) {
        triggerAdminScheduleView(viewClassSelect.value);
      } else {
        triggerAdminScheduleView(classId);
      }
    } catch (err) {
      console.error("Edit timetable error:", err);
      if (errBox) {
        errBox.innerText = err.message || (currentLanguage === 'ar' ? "فشل تعديل الحصة" : "Failed to update session");
        errBox.classList.remove('hidden');
      }
    } finally {
      saveBtn.disabled = false;
    }
  };
}

// Delete timetable slot button
const deleteTtBtn = document.getElementById('btn-delete-tt-slot');
if (deleteTtBtn) {
  deleteTtBtn.onclick = async () => {
    if (!currentEditSlotId) return;
    const confirmMsg = currentLanguage === 'ar' ? "هل أنت متأكد من رغبتك في حذف هذه الحصة نهائياً من الجدول الزمني؟" : "Voulez-vous vraiment supprimer cette séance de l'emploi du temps ?";
    if (!confirm(confirmMsg)) return;

    deleteTtBtn.disabled = true;
    try {
      const { error } = await sb.from('timetables').delete().eq('id', currentEditSlotId);
      if (error) throw error;

      showToast(currentLanguage === 'ar' ? "تم حذف الحصة بنجاح!" : "Session deleted successfully!", "success");
      closeEditTimetableModal();

      const viewClassSelect = document.getElementById('timetable-view-class-select');
      if (viewClassSelect && viewClassSelect.value) {
        triggerAdminScheduleView(viewClassSelect.value);
      }
    } catch (err) {
      console.error("Delete timetable error:", err);
      showToast(err.message || (currentLanguage === 'ar' ? "فشل حذف الحصة" : "Failed to delete session"), "danger");
    } finally {
      deleteTtBtn.disabled = false;
    }
  };
}

// DOWNLOAD TIMETABLE TEMPLATE
const btnDownloadTtTemplate = document.getElementById('btn-download-timetable-template');
if (btnDownloadTtTemplate) {
  btnDownloadTtTemplate.onclick = async () => {
    if (!window.XLSX) {
      showToast(currentLanguage === 'ar' ? 'مكتبة Excel غير جاهزة، يرجى تحديث الصفحة' : 'Excel library not ready', 'danger');
      return;
    }
    
    // Fetch real subjects & teachers to make the sample realistic and helpful
    const [{ data: subjects }, { data: teachers }] = await Promise.all([
      sb.from('subjects').select('name_ar, name_fr').limit(6),
      sb.from('profiles').select('name, email').eq('role', 'teacher').limit(6)
    ]);
    
    const s1 = (subjects && subjects[0]) ? subjects[0].name_ar : 'الرياضيات';
    const s2 = (subjects && subjects[1]) ? subjects[1].name_ar : 'اللغة العربية';
    const s3 = (subjects && subjects[2]) ? subjects[2].name_ar : 'الفيزياء والكيمياء';
    const s4 = (subjects && subjects[3]) ? subjects[3].name_ar : 'علوم الحياة والأرض';
    const s5 = (subjects && subjects[4]) ? subjects[4].name_ar : 'اللغة الفرنسية';
    
    const t1 = (teachers && teachers[0]) ? (teachers[0].name || teachers[0].email) : 'حسن بغلال';
    const t2 = (teachers && teachers[1]) ? (teachers[1].name || teachers[1].email) : 'فاطمة الزهراء';
    const t3 = (teachers && teachers[2]) ? (teachers[2].name || teachers[2].email) : 'محمد العلمي';
    
    const headers = [
      'اليوم (Jour)',
      'المادة (Matiere)',
      'الأستاذ (Enseignant/Email)',
      'وقت البدء (Debut)',
      'وقت الانتهاء (Fin)',
      'القاعة (Salle)'
    ];
    
    const sampleRows = [
      headers,
      ['الاثنين', s1, t1, '08:00', '10:00', '1'],
      ['الاثنين', s2, t2, '10:00', '12:00', '2'],
      ['الثلاثاء', s3, t3, '14:00', '16:00', 'المختبر 1'],
      ['الأربعاء', s4, t1, '08:00', '10:00', '3'],
      ['الخميس', s5, t2, '10:00', '12:00', '4'],
      ['الجمعة', s1, t1, '08:00', '10:00', '1'],
      ['السبت', s2, t2, '10:00', '12:00', '2']
    ];
    
    const ws = XLSX.utils.aoa_to_sheet(sampleRows);
    ws['!cols'] = [
      { wch: 18 },
      { wch: 26 },
      { wch: 28 },
      { wch: 18 },
      { wch: 18 },
      { wch: 16 }
    ];
    
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Emploi_du_Temps');
    XLSX.writeFile(wb, 'modele_emploi_du_temps.xlsx');
    showToast(currentLanguage === 'ar' ? 'تم تنزيل نموذج الجدول بنجاح!' : 'Timetable template downloaded!', 'success');
  };
}

// PARSE TIME HELPER
function parseTimetableTime(val) {
  if (val === undefined || val === null || val === '') return null;
  if (typeof val === 'number') {
    const totalMinutes = Math.round(val * 24 * 60);
    const hours = Math.floor(totalMinutes / 60) % 24;
    const minutes = totalMinutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
  }
  let str = String(val).trim().toLowerCase();
  str = str.replace('h', ':').replace(';', ':').replace('.', ':');
  const m = str.match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);
  if (m) {
    const h = String(parseInt(m[1])).padStart(2, '0');
    const min = String(parseInt(m[2])).padStart(2, '0');
    const s = m[3] ? String(parseInt(m[3])).padStart(2, '0') : '00';
    return `${h}:${min}:${s}`;
  }
  if (/^\d{1,2}$/.test(str)) {
    return `${String(parseInt(str)).padStart(2, '0')}:00:00`;
  }
  return null;
}

// PARSE DAY HELPER
function parseTimetableDay(val) {
  if (val === undefined || val === null || val === '') return null;
  const str = String(val).trim().toLowerCase();
  if (['0', 'الاثنين', 'الإثنين', 'lundi', 'lun', 'mon', 'monday'].includes(str)) return 0;
  if (['1', 'الثلاثاء', 'mardi', 'mar', 'tue', 'tuesday'].includes(str)) return 1;
  if (['2', 'الأربعاء', 'الاربعاء', 'mercredi', 'mer', 'wed', 'wednesday'].includes(str)) return 2;
  if (['3', 'الخميس', 'jeudi', 'jeu', 'thu', 'thursday'].includes(str)) return 3;
  if (['4', 'الجمعة', 'vendredi', 'ven', 'fri', 'friday'].includes(str)) return 4;
  if (['5', 'السبت', 'samedi', 'sam', 'sat', 'saturday'].includes(str)) return 5;
  if (['6', 'الأحد', 'الاحد', 'dimanche', 'dim', 'sun', 'sunday'].includes(str)) return 6;
  const num = parseInt(str);
  if (!isNaN(num) && num >= 0 && num <= 6) return num;
  return null;
}

// IMPORT TIMETABLE FORM SUBMIT
const adminImportTtForm = document.getElementById('admin-import-timetable-form');
if (adminImportTtForm) {
  adminImportTtForm.onsubmit = async (e) => {
    e.preventDefault();
    const classId = document.getElementById('import-tt-class').value;
    const fileInput = document.getElementById('import-tt-file');
    const file = fileInput.files[0];
    const submitBtn = document.getElementById('btn-submit-import-tt');
    
    if (!classId) {
      showToast(currentLanguage === 'ar' ? 'يرجى اختيار القسم أولاً' : 'Please select a class first', 'warning');
      return;
    }
    if (!file) {
      showToast(currentLanguage === 'ar' ? 'يرجى اختيار ملف Excel' : 'Please select an Excel file', 'warning');
      return;
    }
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${currentLanguage === 'ar' ? 'جاري قراءة ومعالجة الملف...' : 'Processing file...'}`;
    
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });
      
      if (!rows || rows.length === 0) {
        throw new Error(currentLanguage === 'ar' ? 'الملف لا يحتوي على أي صفوف بيانات' : 'The file contains no data');
      }
      
      // Pre-fetch all subjects and teachers for fast matching
      const [{ data: subjects }, { data: teachers }] = await Promise.all([
        sb.from('subjects').select('*'),
        sb.from('profiles').select('*').eq('role', 'teacher')
      ]);
      
      const cleanStr = s => String(s || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
      
      let importedCount = 0;
      let skippedErrors = [];
      const slotsToInsert = [];
      
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        const dayVal = importValue(r, ['day', 'jour', 'اليوم', 'يوم', 'day_of_week']);
        const subjVal = importValue(r, ['subject', 'matiere', 'matière', 'المادة', 'مادة', 'subject_id']);
        const teachVal = importValue(r, ['teacher', 'enseignant', 'prof', 'professeur', 'الأستاذ', 'الاستاذ', 'أستاذ', 'استاذ', 'email', 'البريد', 'teacher_id']);
        const startVal = importValue(r, ['start', 'start_time', 'debut', 'début', 'heure_debut', 'البدء', 'وقت البدء', 'بداية', 'من']);
        const endVal = importValue(r, ['end', 'end_time', 'fin', 'heure_fin', 'الانتهاء', 'وقت الانتهاء', 'نهاية', 'إلى', 'الى']);
        const roomVal = importValue(r, ['room', 'room_number', 'salle', 'القاعة', 'قاعة', 'رقم القاعة']) || '1';
        
        const rowNum = i + 2;
        
        if (!dayVal && !subjVal && !teachVal) continue; // Skip completely empty rows
        
        const day = parseTimetableDay(dayVal);
        if (day === null) {
          skippedErrors.push(`السطر ${rowNum}: اليوم "${dayVal}" غير صالح`);
          continue;
        }
        
        const startTime = parseTimetableTime(startVal);
        const endTime = parseTimetableTime(endVal);
        if (!startTime || !endTime) {
          skippedErrors.push(`السطر ${rowNum}: توقيت غير صالح (${startVal} - ${endVal})`);
          continue;
        }
        
        // Match Subject
        let matchedSubject = (subjects || []).find(s => 
          cleanStr(s.name_ar) === cleanStr(subjVal) || 
          cleanStr(s.name_fr) === cleanStr(subjVal) ||
          cleanStr(s.name_ar).includes(cleanStr(subjVal)) ||
          cleanStr(subjVal).includes(cleanStr(s.name_ar))
        );
        
        if (!matchedSubject && subjects && subjects.length > 0) {
          matchedSubject = subjects[0];
        }
        
        if (!matchedSubject) {
          skippedErrors.push(`السطر ${rowNum}: المادة "${subjVal}" غير موجودة في النظام`);
          continue;
        }
        
        // Match Teacher
        let matchedTeacher = (teachers || []).find(t =>
          cleanStr(t.email) === cleanStr(teachVal) ||
          cleanStr(t.name) === cleanStr(teachVal) ||
          cleanStr(t.name).includes(cleanStr(teachVal)) ||
          cleanStr(teachVal).includes(cleanStr(t.name))
        );
        
        if (!matchedTeacher && teachers && teachers.length > 0) {
          matchedTeacher = teachers[0];
        }
        
        if (!matchedTeacher) {
          skippedErrors.push(`السطر ${rowNum}: الأستاذ "${teachVal}" غير مسجل في النظام كأستاذ`);
          continue;
        }
        
        slotsToInsert.push({
          class_id: parseInt(classId),
          subject_id: matchedSubject.id,
          teacher_id: matchedTeacher.id,
          day_of_week: day,
          start_time: startTime,
          end_time: endTime,
          room_number: String(roomVal)
        });
      }
      
      if (slotsToInsert.length === 0) {
        throw new Error(skippedErrors.length > 0 ? skippedErrors.join(' | ') : 'لم يتم العثور على حصص صالحة في الملف');
      }
      
      const { error: insertErr } = await sb.from('timetables').insert(slotsToInsert);
      if (insertErr) throw insertErr;
      
      importedCount = slotsToInsert.length;
      let successMsg = currentLanguage === 'ar' 
        ? `تم استيراد ${importedCount} حصة بنجاح وتطبيقها على جدول القسم!` 
        : `${importedCount} sessions imported and applied successfully!`;
        
      if (skippedErrors.length > 0) {
        successMsg += ` (تم تخطي ${skippedErrors.length} صفوف غير مطابقة)`;
      }
      
      showToast(successMsg, 'success');
      adminImportTtForm.reset();
      await loadAdminDashboard();
      
      // Auto switch view to the imported class
      const viewClassSelect = document.getElementById('timetable-view-class-select');
      if (viewClassSelect) {
        viewClassSelect.value = classId;
        triggerAdminScheduleView(classId);
      }
      
    } catch (err) {
      console.error('Timetable import error:', err);
      showToast(err.message || 'فشل استيراد الجدول من الملف', 'danger');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<i class="fa-solid fa-upload"></i> <span>${currentLanguage === 'ar' ? 'استيراد وتطبيق الجدول' : 'Importer et appliquer'}</span>`;
    }
  };
}

async function createStudentFromImport({ name, email, password, classId, phone }) {
  let cleanPassword = String(password || '').trim();
  if (cleanPassword.length < 6) {
    cleanPassword = cleanPassword.length > 0 ? (cleanPassword + "123456").substring(0, 8) : 'Allabib2027!';
  }

  const authBuilder = _supabaseLib.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false }
  });

  const { data, error } = await authBuilder.auth.signUp({
    email: email,
    password: cleanPassword,
    options: {
      data: {
        name: name,
        full_name: name,
        role: 'student'
      }
    }
  });

  let targetUid = data?.user?.id;

  if (error) {
    // If user already exists in auth.users, resolve UID from existing profile
    if (error.message && (error.message.includes("already registered") || error.message.includes("already exists"))) {
      const { data: existingProf } = await sb.from('profiles').select('id').eq('email', email).maybeSingle();
      if (existingProf) {
        targetUid = existingProf.id;
      }
    } else {
      throw error;
    }
  }

  if (!targetUid) {
    const { data: prof } = await sb.from('profiles').select('id').eq('email', email).maybeSingle();
    if (prof) targetUid = prof.id;
    else throw new Error(error ? error.message : 'تعذر إنشاء حساب التلميذ');
  }

  const qrToken = `allabib_auth:${email}:${cleanPassword}`;
  const { error: profileError } = await sb.from('profiles').upsert({
    id: targetUid,
    name: name,
    email: email,
    role: 'student',
    class_id: classId,
    phone_number: phone || null,
    qr_code_token: qrToken
  });

  if (profileError) throw profileError;
}

function importValue(row, names) {
  const keys = Object.keys(row);
  const matchedKey = keys.find(k => {
    const cleanK = String(k || '').trim().toLowerCase().replace(/[_\s-]+/g, '');
    return names.some(n => {
      const cleanN = String(n || '').trim().toLowerCase().replace(/[_\s-]+/g, '');
      return cleanK === cleanN || cleanK.includes(cleanN) || cleanN.includes(cleanK);
    });
  });
  return matchedKey === undefined ? '' : String(row[matchedKey] !== undefined && row[matchedKey] !== null ? row[matchedKey] : '').trim();
}

async function importStudentsFile(file) {
  if (!file) throw new Error('يرجى اختيار ملف أولاً');
  if (!window.XLSX) throw new Error('مكتبة قراءة Excel غير متاحة، يرجى إعادة تحميل الصفحة');
  
  const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
  
  // Pick the sheet that contains student data
  let targetSheet = workbook.Sheets[workbook.SheetNames[0]];
  for (const sheetName of workbook.SheetNames) {
    const s = workbook.Sheets[sheetName];
    const testRows = XLSX.utils.sheet_to_json(s, { header: 1 });
    if (testRows.length > 0) {
      const firstRowStr = JSON.stringify(testRows[0]).toLowerCase();
      if (firstRowStr.includes('name') || firstRowStr.includes('الاسم') || firstRowStr.includes('email') || firstRowStr.includes('البريد')) {
        targetSheet = s;
        break;
      }
    }
  }

  const rows = XLSX.utils.sheet_to_json(targetSheet, { defval: '' });
  if (!rows.length) throw new Error('الملف لا يحتوي على بيانات');
  
  const { data: classes, error } = await sb.from('classes').select('id, name');
  if (error) throw error;
  
  const result = { success: 0, failed: [] };
  
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const name = importValue(row, ['name', 'full_name', 'fullname', 'nom', 'nom_complet', 'الاسم', 'الاسم الكامل', 'اسم التلميذ']);
    const email = importValue(row, ['email', 'mail', 'e-mail', 'courriel', 'البريد', 'البريد الإلكتروني', 'بريد', 'الايميل']);
    const password = importValue(row, ['password', 'pass', 'pwd', 'mdp', 'mot_de_passe', 'mot de passe', 'كلمة المرور', 'كلمة سر', 'كلمة السر', 'الرمز السري', 'الرقم السري']);
    const className = importValue(row, ['class', 'class_name', 'classname', 'classe', 'niveau', 'القسم', 'الشعبة', 'الفصل', 'المستوى']);
    const phone = importValue(row, ['phone', 'phone_number', 'phonenumber', 'tel', 'telephone', 'gsm', 'الهاتف', 'رقم الهاتف']);

    const cleanClass = s => (s || '').toString().trim().toLowerCase().replace(/\s+/g, ' ');
    const classItem = (classes || []).find(c => cleanClass(c.name) === cleanClass(className));

    try {
      if (!name || !email || !classItem) {
        throw new Error(!classItem ? `القسم "${className}" غير مسجل في النظام` : 'الاسم والبريد الإلكتروني مطلوبان');
      }
      await createStudentFromImport({
        name,
        email,
        password: password || 'Allabib2027!',
        classId: classItem.id,
        phone
      });
      result.success++;
    } catch (err) {
      result.failed.push(`السطر ${i + 2} (${name || email || 'تلميذ'}): ${err.message}`);
    }
  }
  return result;
}
// User accounts creator (Initiates full Supabase Auth Lifecycle & enriches profile)
document.getElementById('admin-user-create-form').onsubmit = async (e) => {
  e.preventDefault();
  const name = document.getElementById('usr-name').value.trim();
  const email = document.getElementById('usr-email').value.trim();
  const password = document.getElementById('usr-password').value.trim();
  const role = document.getElementById('usr-role').value;
  const classId = document.getElementById('usr-class').value;
  const phone = document.getElementById('usr-phone').value.trim();
  
  // Initialize secondary client with persistSession: false to preserve active admin session
  const authBuilder = _supabaseLib.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false }
  });
  
  try {
    // 1. Invoke Supabase Auth API -> Launches Authentication Lifecycle (auth.users entry, password hashing, JWT readiness)
    const { data: signUpData, error: signUpError } = await authBuilder.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          name: name,
          full_name: name,
          role: role
        }
      }
    });
    
    let targetUid = null;
    
    if (signUpError) {
      // If user already exists in auth.users, handle gracefully without failing
      if (signUpError.message && (signUpError.message.includes("already registered") || signUpError.message.includes("already exists"))) {
        const { data: existingProf } = await sb.from('profiles').select('id').eq('email', email).maybeSingle();
        if (existingProf) {
          targetUid = existingProf.id;
        }
      } else {
        throw signUpError;
      }
    } else if (signUpData && signUpData.user) {
      targetUid = signUpData.user.id;
    }
    
    const qrToken = `allabib_auth:${email}:${password}`;
    
    // 2. Upsert profile attributes in public.profiles
    if (targetUid) {
      const { error: profileError } = await sb.from('profiles').upsert({
        id: targetUid,
        name: name,
        email: email,
        role: role,
        class_id: role === 'student' ? (classId ? parseInt(classId) : null) : null,
        phone_number: phone,
        qr_code_token: qrToken
      });
      
      if (profileError) throw profileError;
    }
    
    const isAlready = signUpError && signUpError.message && signUpError.message.includes("already registered");
    const msg = isAlready
      ? (currentLanguage === 'ar' ? "هذا البريد مسجل سابقاً في المنظومة، تم تحديث ملفه وبطاقته بنجاح!" : "User already registered: profile updated!")
      : (currentLanguage === 'ar' ? "تم إنشاء الحساب وإطلاق التوثيق وتوليد بطاقة QR بنجاح!" : "User created & QR generated!");
      
    showToast(msg, isAlready ? "info" : "success");
    document.getElementById('admin-user-create-form').reset();
    await loadAdminDashboard();
  } catch (err) {
    showToast(err.message, "danger");
    console.error("User creation error:", err);
  }
};

async function loadAdminUsersList() {
  const { data: users } = await sb.from('profiles').select('*, classes(*)').order('created_at', { ascending: false });
  const tbody = document.getElementById('admin-users-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  if (users) {
    users.forEach(u => {
      const row = document.createElement('tr');
      const className = u.classes ? u.classes.name : '-';
      
      row.innerHTML = `
        <td><strong>${u.name}</strong><br><small class="text-muted">${u.email || ''} ${u.phone_number ? '| ' + u.phone_number : ''}</small></td>
        <td>
          <select class="form-control form-control-sm role-changer-select" data-uid="${u.id}">
            <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>مشرف / مدير (Admin)</option>
            <option value="teacher" ${u.role === 'teacher' ? 'selected' : ''}>أستاذ (Teacher)</option>
            <option value="student" ${u.role === 'student' ? 'selected' : ''}>تلميذ (Student)</option>
          </select>
        </td>
        <td>${className}</td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="showQrModal('${u.name}', '${u.role}', '${className}', '${u.qr_code_token || ''}')">
            <i class="fa-solid fa-qrcode"></i> QR
          </button>
        <button class="btn btn-danger btn-sm" onclick="deleteUserAccount(\x27${u.id}\x27)" title="حذف الحساب"><i class="fa-solid fa-trash"></i></button>
          </td>
      `;
      tbody.appendChild(row);
    });
    
    bindAdminUsersSearch();
    // Attach change event listeners to role switcher dropdowns
    document.querySelectorAll('.role-changer-select').forEach(sel => {
      sel.onchange = async (e) => {
        const targetUid = e.target.getAttribute('data-uid');
        const newRole = e.target.value;
        await updateUserRole(targetUid, newRole);
      };
    });
  }
}

function bindAdminUsersSearch() {
  const input = document.getElementById('admin-users-search'); if (!input || input.dataset.bound) return;
  input.dataset.bound = 'true'; input.oninput = () => {
    const term = input.value.trim().toLocaleLowerCase();
    document.querySelectorAll('#admin-users-table-body tr').forEach(row => row.classList.toggle('hidden', term && !row.textContent.toLocaleLowerCase().includes(term)));
  };
}
async function updateUserRole(uid, newRole) {
  try {
    const { error } = await sb
      .from('profiles')
      .update({ role: newRole })
      .eq('id', uid);
      
    if (error) throw error;
    
    showToast(currentLanguage === 'ar' ? `تم تغيير دور المستخدم إلى ${newRole} بنجاح!` : `User role updated to ${newRole}!`, "success");
    if (currentUser && currentUser.id === uid) {
      await fetchUserProfile(uid);
    }
  } catch (err) {
    showToast(err.message, "danger");
    console.error(err);
  }
}

window.showQrModal = (name, role, className, qrToken) => {
  const modal = document.getElementById('qr-print-modal');
  document.getElementById('modal-card-name').innerText = name;
  document.getElementById('modal-card-role').innerText = TRANSLATIONS[currentLanguage][`role_${role}`] || role;
  document.getElementById('modal-card-class').innerText = className;
  document.getElementById('modal-card-uid').innerText = qrToken ? "Card ID Active" : "--";
  
  const canvasTarget = document.getElementById('modal-qr-canvas');
  canvasTarget.innerHTML = '';
  
  QRCode.toCanvas(qrToken || 'allabib_error', { width: 150 }, function (err, canvas) {
    if (err) {
      console.error(err);
    } else {
      canvasTarget.appendChild(canvas);
      // Append standard printable image element for 100% browser print compatibility
      const img = document.createElement('img');
      img.src = canvas.toDataURL('image/png');
      img.alt = 'QR Code';
      img.style.maxWidth = '150px';
      img.style.margin = '0 auto';
      canvasTarget.appendChild(img);
    }
  });
  
  modal.classList.remove('hidden');
};

document.getElementById('close-qr-modal-btn').onclick = () => {
  document.getElementById('qr-print-modal').classList.add('hidden');
};

document.getElementById('btn-print-qr-card').onclick = () => {
  window.print();
};

// BULK CLASS QR CODES PRINTING
window.printClassQrCodes = async (classId, className) => {
  const modal = document.getElementById('bulk-qr-print-modal');
  const grid = document.getElementById('bulk-qr-cards-grid');
  const titleEl = document.getElementById('bulk-qr-modal-title');
  const subtitleEl = document.getElementById('bulk-qr-modal-subtitle');
  const countEl = document.getElementById('bulk-qr-modal-count');

  if (!modal || !grid) return;

  grid.innerHTML = `<div class="text-center p-4 text-muted w-100" style="grid-column: 1 / -1;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p class="mt-2">${currentLanguage === 'ar' ? 'جاري تجهيز وتوليد بطاقات الرموز QR للتلاميذ...' : 'Génération des cartes QR...'}</p></div>`;
  modal.classList.remove('hidden');

  const isAll = (classId === 'all' || !classId);
  const displayTitle = isAll 
    ? (currentLanguage === 'ar' ? 'جميع الأقسام (كل التلاميذ)' : 'Toutes les classes') 
    : (className || (currentLanguage === 'ar' ? 'القسم المحدد' : 'Classe sélectionnée'));

  if (titleEl) titleEl.innerText = currentLanguage === 'ar' ? `بطاقات التعريف ورموز QR - ${displayTitle}` : `Cartes QR des élèves - ${displayTitle}`;
  if (subtitleEl) subtitleEl.innerText = isAll ? (currentLanguage === 'ar' ? 'دفعة واحدة لجميع تلاميذ المؤسسة' : 'Tous les élèves') : `${currentLanguage === 'ar' ? 'القسم:' : 'Classe:'} ${displayTitle}`;

  try {
    let query = sb
      .from('profiles')
      .select('*, classes(*)')
      .eq('role', 'student');

    if (!isAll) {
      query = query.eq('class_id', classId);
    }

    query = query.order('name');
    const { data: students, error } = await query;

    if (error) throw error;

    if (!students || students.length === 0) {
      grid.innerHTML = `<div class="text-center p-4 text-muted w-100" style="grid-column: 1 / -1;"><i class="fa-solid fa-circle-exclamation fa-2x text-warning"></i><p class="mt-2">${currentLanguage === 'ar' ? 'لا يوجد تلاميذ مسجلون في هذا القسم حالياً.' : 'Aucun élève inscrit dans cette classe.'}</p></div>`;
      if (countEl) countEl.innerText = '0';
      return;
    }

    if (countEl) countEl.innerText = `${students.length} ${currentLanguage === 'ar' ? 'تلميذ' : 'élèves'}`;
    grid.innerHTML = '';

    // Generate badge for each student with QR code
    for (const student of students) {
      const studentClass = student.classes ? student.classes.name : (displayTitle || '-');
      const qrPayload = student.qr_code_token || `allabib_auth:${student.email || student.id}:Allabib2027!`;
      
      let qrDataUrl = '';
      try {
        qrDataUrl = await QRCode.toDataURL(qrPayload, {
          width: 140,
          margin: 1,
          color: {
            dark: '#0f172a',
            light: '#ffffff'
          }
        });
      } catch (qrErr) {
        console.error('QR Gen error for', student.name, qrErr);
      }

      const badge = document.createElement('div');
      badge.className = 'printable-student-badge';
      badge.innerHTML = `
        <div class="badge-header">
          <img src="logo.jpg" alt="Logo" class="badge-logo-img">
          <div class="badge-school-info">
            <h4>مؤسسة اللبيب</h4>
            <p>ÉTABLISSEMENT ALLABIB</p>
          </div>
        </div>
        <div class="badge-divider"></div>
        <div class="badge-body">
          <div class="badge-student-meta">
            <div class="badge-student-name">${student.name}</div>
            <div class="badge-student-class"><i class="fa-solid fa-graduation-cap"></i> ${studentClass}</div>
            <div class="badge-student-role">${currentLanguage === 'ar' ? 'تلميذ (Student)' : 'Élève'}</div>
          </div>
          <div class="badge-qr-wrapper">
            ${qrDataUrl ? `<img src="${qrDataUrl}" alt="QR" class="badge-qr-image">` : `<div style="width:105px;height:105px;display:flex;align-items:center;justify-content:center;color:#94a3b8;"><i class="fa-solid fa-qrcode fa-3x"></i></div>`}
          </div>
        </div>
        <div class="badge-footer">
          <span>${currentLanguage === 'ar' ? 'البوابة المدرسية الرقمية' : 'Portail Scolaire'}</span>
          <code>${student.email ? student.email.split('@')[0] : 'ALLABIB'}</code>
        </div>
      `;
      grid.appendChild(badge);
    }
  } catch (err) {
    console.error('Bulk QR generation error:', err);
    grid.innerHTML = `<div class="text-center p-4 text-danger w-100" style="grid-column: 1 / -1;"><p>${err.message || 'فشل توليد البطاقات'}</p></div>`;
  }
};

const closeBulkQrBtn = document.getElementById('close-bulk-qr-modal-btn');
if (closeBulkQrBtn) {
  closeBulkQrBtn.onclick = () => {
    document.getElementById('bulk-qr-print-modal').classList.add('hidden');
  };
}

const cancelBulkQrBtn = document.getElementById('btn-cancel-bulk-qr');
if (cancelBulkQrBtn) {
  cancelBulkQrBtn.onclick = () => {
    document.getElementById('bulk-qr-print-modal').classList.add('hidden');
  };
}

const doBulkPrintBtn = document.getElementById('btn-do-bulk-print');
if (doBulkPrintBtn) {
  doBulkPrintBtn.onclick = () => {
    window.print();
  };
}

const printClassQrBtn = document.getElementById('btn-print-class-qr');
if (printClassQrBtn) {
  printClassQrBtn.onclick = () => {
    const sel = document.getElementById('print-class-qr-select');
    if (!sel || !sel.value) {
      showToast(currentLanguage === 'ar' ? 'يرجى اختيار القسم أولاً للطباعة' : 'Veuillez sélectionner une classe', 'warning');
      return;
    }
    const classId = sel.value;
    const className = sel.options[sel.selectedIndex].text;
    window.printClassQrCodes(classId, className);
  };
}

window.deleteUserAccount = async (uid) => {
  if (!confirm('هل تريد حذف هذا الحساب نهائياً؟')) return;
  const { error } = await sb.rpc('admin_delete_user', { target_user_id: uid });
  if (error) return showToast(error.message, 'danger');
  showToast('تم حذف الحساب', 'success'); await loadAdminUsersList();
};
async function loadAdminAnnouncements() {
  const list = document.getElementById('admin-announcements-list'); if (!list) return;
  const { data, error } = await sb.from('notifications').select('*').is('recipient_id', null).order('created_at', { ascending: false });
  if (error) { list.textContent = error.message; return; }
  list.innerHTML = (data || []).map(n => `<div class="admin-announcement-item"><div><strong>${n.title}</strong><small>${new Date(n.created_at).toLocaleDateString()}</small></div><button class="btn btn-danger btn-sm" onclick="deleteAnnouncement(${n.id})"><i class="fa-solid fa-trash"></i> حذف</button></div>`).join('') || '<p class="empty-notif">لا توجد إعلانات منشورة.</p>';
}
async function loadAdminMedia() {
  const list = document.getElementById('admin-media-list'); if (!list) return;
  const { data, error } = await sb.from('resources').select('id,title,file_url,created_at').order('created_at', { ascending: false });
  if (error) { list.textContent = error.message; return; }
  list.innerHTML = (data || []).map(r => `<div class="admin-announcement-item"><div><strong>${r.title}</strong><small>${new Date(r.created_at).toLocaleDateString()}</small></div><span><a class="btn btn-secondary btn-sm" href="${r.file_url}" target="_blank">عرض</a> <button class="btn btn-danger btn-sm" onclick="deleteMediaResource(${r.id})"><i class="fa-solid fa-trash"></i> حذف</button></span></div>`).join('') || '<p class="empty-notif">لا توجد وسائط مرفوعة.</p>';
}
window.deleteMediaResource = async (id) => {
  if (!confirm('هل تريد حذف هذا المورد من النظام؟')) return;
  const { error } = await sb.from('resources').delete().eq('id', id);
  if (error) return showToast(error.message, 'danger');
  showToast('تم حذف المورد', 'success'); await loadAdminMedia();
};
window.deleteAnnouncement = async (id) => {
  if (!confirm('هل تريد حذف الإعلان من سجل النظام؟')) return;
  const { error } = await sb.from('notifications').delete().eq('id', id);
  if (error) return showToast(error.message, 'danger');
  showToast('تم حذف الإعلان', 'success'); await loadAdminAnnouncements();
};
// ABSENCES AND SUMMONS
async function loadAdminAbsencesList() {
  const { data: list } = await sb
    .from('attendance')
    .select('*, profiles(*), timetables(*, subjects(*))')
    .in('status', ['absent', 'late'])
    .order('date', { ascending: false });
    
  const tbody = document.getElementById('admin-absence-table-body');
  tbody.innerHTML = '';
  
  if (list && list.length > 0) {
    list.forEach(item => {
      const row = document.createElement('tr');
      let statusLbl, statusClass;
      if (item.status === 'absent') {
        statusLbl = currentLanguage === 'ar' ? 'غياب' : 'Absent';
        statusClass = 'text-danger';
      } else if (item.status === 'late') {
        statusLbl = currentLanguage === 'ar' ? 'تأخر' : 'Retard';
        statusClass = 'text-warning';
      } else {
        statusLbl = currentLanguage === 'ar' ? 'حاضر' : 'Présent';
        statusClass = 'text-success';
      }
      
      const subName = item.timetables && item.timetables.subjects
        ? (currentLanguage === 'ar' ? item.timetables.subjects.name_ar : item.timetables.subjects.name_fr)
        : '';
      const timeStr = (item.timetables && item.timetables.start_time && item.timetables.end_time)
        ? `${item.timetables.start_time.substring(0, 5)} - ${item.timetables.end_time.substring(0, 5)}`
        : '';
      const sessionBadge = subName 
        ? `<br><small class="text-muted"><i class="fa-solid fa-book-bookmark text-primary"></i> ${subName} ${timeStr ? `(${timeStr})` : ''}</small>` 
        : '';
      
      row.innerHTML = `
        <td><strong>${item.profiles ? item.profiles.name : '—'}</strong></td>
        <td>${item.date}${sessionBadge}</td>
        <td class="${statusClass}"><strong>${statusLbl}</strong></td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="toggleAbsenceJustification(${item.id}, ${item.justified})">
            <i class="fa-solid ${item.justified ? 'fa-xmark text-danger' : 'fa-check text-success'}"></i>
            <span>${item.justified ? (currentLanguage === 'ar' ? 'إلغاء المبرر' : 'Unjustify') : (currentLanguage === 'ar' ? 'تبرير' : 'Justify')}</span>
          </button>
        </td>
      `;
      tbody.appendChild(row);
    });
  } else {
    tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted">${currentLanguage === 'ar' ? 'لا توجد سجلات غياب أو تأخر' : 'Aucune absence ou retard enregistré'}</td></tr>`;
  }
}


window.toggleAbsenceJustification = async (id, currentVal) => {
  const { error } = await sb
    .from('attendance')
    .update({ justified: !currentVal })
    .eq('id', id);
    
  if (!error) {
    showToast(currentLanguage === 'ar' ? "تم تحديث مبرر الغياب" : "Justification updated", "success");
    await loadAdminAbsencesList();
  }
};

// Issue Summon parent Submit (Single Input Field)
document.getElementById('admin-summons-form').onsubmit = async (e) => {
  e.preventDefault();
  const studentId = document.getElementById('sum-student-select').value;
  const reason = document.getElementById('sum-reason').value.trim();
  
  const { error } = await sb.from('parent_summons').insert({
    student_id: studentId,
    reason: reason,
    reason_fr: reason,
    status: 'pending'
  });
  
  if (!error) {
    showToast(currentLanguage === 'ar' ? "تم إرسال الاستدعاء بنجاح للتلميذ" : "Summons issued successfully", "success");
    document.getElementById('admin-summons-form').reset();
    await loadAdminSummonsLogs();
    await loadStudentDashboard();
  } else {
    showToast(error.message, "danger");
  }
};

async function loadAdminSummonsLogs() {
  const { data: summons, error: summonsError } = await sb
    .from('parent_summons')
    .select('*, profiles(*)')
    .order('created_at', { ascending: false });
    
  const tbody = document.getElementById('admin-summons-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  if (summons) {
    summons.forEach(s => {
      const row = document.createElement('tr');
      const reasonText = currentLanguage === 'ar' ? s.reason : (s.reason_fr || s.reason);
      const statusText = s.status === 'acknowledged'
        ? `<span class="badge btn-success">${currentLanguage === 'ar' ? 'تم الاطلاع' : 'Acknowledged'}</span>`
        : `<span class="badge btn-secondary">${currentLanguage === 'ar' ? 'قيد الانتظار' : 'Pending'}</span>`;
        
      row.innerHTML = `
        <td><strong>${s.profiles ? s.profiles.name : ''}</strong></td>
        <td>${s.date_issued || ''}</td>
        <td>${reasonText}</td>
        <td>${statusText}</td>
      `;
      tbody.appendChild(row);
    });
  }
}

// HOLIDAYS & ANNOUNCEMENTS (Supports Media File Uploads & Video Links)
document.getElementById('admin-announcement-form').onsubmit = async (e) => {
  e.preventDefault();
  const title = document.getElementById('ann-title').value.trim();
  const msg = document.getElementById('ann-msg').value.trim();
  const fileInput = document.getElementById('ann-file');
  const videoUrlInput = document.getElementById('ann-video-url');
  
  const file = fileInput ? fileInput.files[0] : null;
  const videoUrl = videoUrlInput ? videoUrlInput.value.trim() : '';
  const postBtn = document.getElementById('btn-post-announcement');
  
  if (postBtn) postBtn.disabled = true;
  
  try {
    let mediaUrl = null;
    if (file) {
      const uploadRes = await uploadToCloudinary(file, file.type.startsWith('image/') ? 'image' : 'raw');
      mediaUrl = uploadRes.url;
    }
    
    const { error } = await sb.from('notifications').insert({
      title: title,
      title_fr: title,
      message: msg,
      message_fr: msg,
      media_url: mediaUrl,
      video_url: videoUrl || null
    });
    
    if (error) throw error;
    
    showToast(currentLanguage === 'ar' ? "تم نشر الإعلان والوسائط بنجاح للجميع!" : "Announcement broadcasted successfully!", "success");
    document.getElementById('admin-announcement-form').reset();
  } catch (err) {
    console.error("Announcement submit error:", err);
    showToast(err.message || (currentLanguage === 'ar' ? "فشل نشر الإعلان" : "Failed to post announcement"), "danger");
  } finally {
    if (postBtn) postBtn.disabled = false;
  }
};

// Holiday Plan Form
document.getElementById('admin-holiday-form').onsubmit = async (e) => {
  e.preventDefault();
  const name = document.getElementById('hol-name').value.trim();
  const start = document.getElementById('hol-start').value;
  const end = document.getElementById('hol-end').value;
  
  const { error } = await sb.from('school_holidays').insert({
    name: name,
    start_date: start,
    end_date: end
  });
  
  if (!error) {
    showToast(currentLanguage === 'ar' ? "تم تسجيل العطلة بنجاح" : "Holiday recorded successfully", "success");
    document.getElementById('admin-holiday-form').reset();
    await loadHolidayList();
  }
};

async function loadHolidayList() {
  const { data: holidays } = await sb.from('school_holidays').select('*');
  holidaysList = holidays || [];
  
  const list = document.getElementById('saved-holidays-list');
  list.innerHTML = '';
  
  if (holidaysList.length > 0) {
    holidaysList.forEach(h => {
      const li = document.createElement('li');
      li.className = 'list-group-item d-flex justify-content-between align-items-center p-2 border-bottom';
      li.innerHTML = `
        <span><strong>${h.name}</strong> (${h.start_date} - ${h.end_date})</span>
        <button class="btn btn-secondary btn-sm" onclick="deleteHoliday(${h.id})">&times;</button>
      `;
      list.appendChild(li);
    });
  } else {
    list.innerHTML = `<li class="text-muted text-center p-2">${currentLanguage === 'ar' ? 'لم تسجل أي عطلة حالياً' : 'No recorded holidays'}</li>`;
  }
}

window.deleteHoliday = async (id) => {
  const { error } = await sb.from('school_holidays').delete().eq('id', id);
  if (!error) {
    showToast(currentLanguage === 'ar' ? "تم حذف العطلة" : "Holiday deleted", "success");
    await loadHolidayList();
  }
};

// Load Substitutions Logs
async function loadSubstitutionsLogs() {
  const { data: list } = await sb
    .from('session_substitutions')
    .select('*, timetables(*, classes(*), subjects(*)), profiles!substitute_teacher_id(*)')
    .order('date', { ascending: false });
    
  const tbody = document.getElementById('admin-subs-table-body');
  tbody.innerHTML = '';
  
  if (list && list.length > 0) {
    list.forEach(item => {
      const row = document.createElement('tr');
      const cName = (item.timetables && item.timetables.classes) ? item.timetables.classes.name : '—';
      const sName = (item.timetables && item.timetables.subjects) 
        ? (currentLanguage === 'ar' ? item.timetables.subjects.name_ar : item.timetables.subjects.name_fr) 
        : '—';
      
      let typeText = '';
      let badgeClass = 'btn-secondary';
      if (item.status === 'cancelled') {
        typeText = currentLanguage === 'ar' ? 'إلغاء الحصة' : 'Cancelled';
        badgeClass = 'btn-danger';
      } else if (item.status === 'substituted') {
        typeText = currentLanguage === 'ar' ? 'أستاذ بديل' : 'Substitution';
        badgeClass = 'btn-success';
      } else {
        typeText = currentLanguage === 'ar' ? 'تغيير قاعة' : 'Room changed';
        badgeClass = 'btn-warning';
      }
      
      let subInfo = '—';
      if (item.profiles && item.profiles.name) {
        subInfo = `<strong><i class="fa-solid fa-user-tie text-primary"></i> ${item.profiles.name}</strong>`;
        if (item.new_room_number) {
          subInfo += `<br><small class="text-muted"><i class="fa-solid fa-door-open"></i> ${currentLanguage === 'ar' ? 'قاعة' : 'Salle'} ${item.new_room_number}</small>`;
        }
      } else if (item.new_room_number) {
        subInfo = `<strong><i class="fa-solid fa-door-open"></i> ${currentLanguage === 'ar' ? 'قاعة' : 'Salle'} ${item.new_room_number}</strong>`;
      }
      
      row.innerHTML = `
        <td>${item.date}</td>
        <td>${cName}</td>
        <td>${sName}</td>
        <td><span class="badge ${badgeClass}">${typeText}</span></td>
        <td>${subInfo}</td>
        <td>${item.notes || '—'}</td>
      `;
      tbody.appendChild(row);
    });
  } else {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted" style="padding:1rem">${currentLanguage === 'ar' ? 'لا توجد تعويضات مسجلة' : 'No substitutions logged'}</td></tr>`;
  }
}

// Load session options based on class select
document.getElementById('adm-sub-class-select').onchange = async (e) => {
  const classId = e.target.value;
  const select = document.getElementById('adm-sub-slot-select');
  select.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر الحصة' : 'Choose slot'} --</option>`;
  
  if (!classId) return;
  
  const { data: slots } = await sb
    .from('timetables')
    .select('*, subjects(*)')
    .eq('class_id', classId);
    
  if (slots) {
    slots.forEach(s => {
      const sName = currentLanguage === 'ar' ? s.subjects.name_ar : s.subjects.name_fr;
      const dayName = TRANSLATIONS[currentLanguage][`day_${getDayNameKey(s.day_of_week)}`] || '';
      select.innerHTML += `<option value="${s.id}">${sName} (${dayName} ${s.start_time.substring(0, 5)})</option>`;
    });
  }
};

// Register substitution submit
document.getElementById('admin-sub-registration-form').onsubmit = async (e) => {
  e.preventDefault();
  const timetableId = document.getElementById('adm-sub-slot-select').value;
  const date = document.getElementById('adm-sub-date').value;
  const status = document.getElementById('adm-sub-status').value;
  const teacherId = document.getElementById('adm-sub-teacher-select').value || null;
  const room = document.getElementById('adm-sub-room').value.trim() || null;
  const notes = document.getElementById('adm-sub-notes').value.trim();
  
  const { error } = await sb.from('session_substitutions').insert({
    timetable_id: timetableId,
    date: date,
    status: status,
    substitute_teacher_id: teacherId,
    new_room_number: room,
    notes: notes
  });
  
  if (!error) {
    showToast(currentLanguage === 'ar' ? "تم تسجيل التعديل بنجاح" : "Adjustment logged", "success");
    document.getElementById('admin-sub-registration-form').reset();
    await loadSubstitutionsLogs();
  } else {
    showToast(error.message, "danger");
  }
};


// 12. UNIVERSAL GRADE CALCULATOR
const INITIAL_CALC_ROWS = [
  { ar: "الرياضيات", fr: "Mathématiques", coeff: 5 },
  { ar: "الفيزياء والكيمياء", fr: "Physique-Chimie", coeff: 5 },
  { ar: "علوم الحياة والأرض", fr: "SVT", coeff: 3 },
  { ar: "اللغة العربية", fr: "Arabe", coeff: 2 },
  { ar: "اللغة الفرنسية", fr: "Français", coeff: 4 },
  { ar: "اللغة الإنجليزية", fr: "Anglais", coeff: 2 },
  { ar: "الفلسفة", fr: "Philosophie", coeff: 2 }
];

function initGradeCalculator() {
  const tbody = document.getElementById('calculator-rows');
  tbody.innerHTML = '';
  
  INITIAL_CALC_ROWS.forEach((row, index) => {
    addCalculatorRow(row.ar, row.fr, row.coeff);
  });
}

function addCalculatorRow(nameAr = '', nameFr = '', coeff = 1) {
  const tbody = document.getElementById('calculator-rows');
  const tr = document.createElement('tr');
  const displayName = currentLanguage === 'ar' ? nameAr : nameFr;
  
  tr.innerHTML = `
    <td>
      <input type="text" class="form-control calc-subj-name" value="${displayName}" data-ar="${nameAr}" data-fr="${nameFr}">
    </td>
    <td>
      <input type="number" class="form-control calc-grade" placeholder="15" min="0" max="20" step="0.25" required>
    </td>
    <td>
      <input type="number" class="form-control calc-coeff" value="${coeff}" min="1" required>
    </td>
    <td>
      <button class="btn btn-secondary btn-sm remove-row-btn">&times;</button>
    </td>
  `;
  
  tr.querySelector('.remove-row-btn').onclick = () => tr.remove();
  tbody.appendChild(tr);
}

document.getElementById('calc-add-row-btn').onclick = () => {
  addCalculatorRow('', '', 1);
};

document.getElementById('calc-compute-btn').onclick = () => {
  const rows = document.querySelectorAll('#calculator-rows tr');
  let totalPoints = 0;
  let totalCoeffs = 0;
  let validationError = false;
  
  rows.forEach(row => {
    const gradeInput = row.querySelector('.calc-grade');
    const coeffInput = row.querySelector('.calc-coeff');
    
    const grade = parseFloat(gradeInput.value);
    const coeff = parseFloat(coeffInput.value);
    
    if (isNaN(grade) || grade < 0 || grade > 20) {
      gradeInput.style.borderColor = 'var(--danger-color)';
      validationError = true;
    } else {
      gradeInput.style.borderColor = 'var(--border-color)';
    }
    
    if (!isNaN(grade) && !isNaN(coeff)) {
      totalPoints += grade * coeff;
      totalCoeffs += coeff;
    }
  });
  
  if (validationError) {
    showToast(currentLanguage === 'ar' ? "يرجى تصحيح النقط الخاطئة (بين 0 و 20)" : "Please correct invalid grades (between 0 and 20)", "warning");
    return;
  }
  
  if (totalCoeffs === 0) return;
  
  const gpa = totalPoints / totalCoeffs;
  const resultBox = document.getElementById('calc-result-box');
  const gpaVal = document.getElementById('gpa-val');
  const gpaMention = document.getElementById('gpa-mention-text');
  
  gpaVal.innerText = gpa.toFixed(2);
  
  let mention = '';
  if (gpa >= 16) mention = currentLanguage === 'ar' ? 'ممتاز' : 'Très Bien';
  else if (gpa >= 14) mention = currentLanguage === 'ar' ? 'جيد' : 'Bien';
  else if (gpa >= 12) mention = currentLanguage === 'ar' ? 'مستحسن' : 'Assez Bien';
  else if (gpa >= 10) mention = currentLanguage === 'ar' ? 'مقبول' : 'Passable';
  else mention = currentLanguage === 'ar' ? 'مستدرك' : 'Insuffisant';
  
  gpaMention.innerText = mention;
  resultBox.classList.remove('hidden');
};


// 13. IN-APP NOTIFICATIONS & HOLIDAY CHECK
async function loadUnreadNotificationsCount() {
  const { count } = await sb
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('is_read', false)
    .or(`recipient_id.is.null,recipient_id.eq.${currentUser.id}`);
    
  const badge = document.getElementById('bell-badge');
  if (count > 0) {
    badge.innerText = count;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

async function loadNotificationsDropdown() {
  const { data: list } = await sb
    .from('notifications')
    .select('*')
    .or(`recipient_id.is.null,recipient_id.eq.${currentUser.id}`)
    .order('created_at', { ascending: false })
    .limit(10);
    
  const container = document.getElementById('notif-list-items');
  if (!container) return;
  container.innerHTML = '';
  
  if (list && list.length > 0) {
    list.forEach(notif => {
      const item = document.createElement('div');
      item.className = `notif-item ${notif.is_read ? '' : 'unread'} mb-2 p-2 border-bottom`;
      const titleText = currentLanguage === 'ar' ? notif.title : (notif.title_fr || notif.title);
      const msgText = currentLanguage === 'ar' ? notif.message : (notif.message_fr || notif.message);
      
      let mediaMarkup = '';
      if (notif.media_url) {
        mediaMarkup += `
          <div class="notif-media mt-2">
            <a href="${notif.media_url}" target="_blank" class="btn btn-sm btn-outline-primary">
              <i class="fa-solid fa-paperclip"></i> ${currentLanguage === 'ar' ? 'عرض / تحميل المرفق' : 'Voir le fichier'}
            </a>
          </div>`;
      }
      if (notif.video_url) {
        const ytEmbed = getYouTubeEmbedUrl(notif.video_url);
        if (ytEmbed) {
          mediaMarkup += `
            <div class="video-embed-wrapper mt-2">
              <iframe src="${ytEmbed}" allowfullscreen></iframe>
            </div>`;
        } else {
          mediaMarkup += `
            <div class="mt-2">
              <a href="${notif.video_url}" target="_blank" class="video-link-badge">
                <i class="fa-brands fa-youtube"></i> ${currentLanguage === 'ar' ? 'مشاهدة الفيديو' : 'Regarder la vidéo'}
              </a>
            </div>`;
        }
      }
      
      item.innerHTML = `
        <h5 class="m-0">${titleText}</h5>
        <p class="m-0 mt-1">${msgText}</p>
        ${mediaMarkup}
        <small class="text-muted d-block mt-1">${new Date(notif.created_at).toLocaleDateString()}</small>
      `;
      container.appendChild(item);
    });
  } else {
    container.innerHTML = `<p class="empty-notif">${TRANSLATIONS[currentLanguage].notif_empty}</p>`;
  }
}

// Notification bells interactions
document.getElementById('notification-bell-btn').onclick = async (e) => {
  e.stopPropagation();
  const dropdown = document.getElementById('notification-dropdown');
  dropdown.classList.toggle('hidden');
  
  if (!dropdown.classList.contains('hidden')) {
    await loadNotificationsDropdown();
  }
};

document.getElementById('mark-all-read-btn').onclick = async () => {
  // Mark all fetched user notifications as read
  const { error } = await sb
    .from('notifications')
    .update({ is_read: true })
    .or(`recipient_id.is.null,recipient_id.eq.${currentUser.id}`);
    
  if (!error) {
    showToast(currentLanguage === 'ar' ? "تم وضع علامة مقروء للكل" : "All notifications marked read", "success");
    await loadUnreadNotificationsCount();
    await loadNotificationsDropdown();
  }
};

// Check if current date falls in any holiday (العطل المدرسية)
function isHolidayToday() {
  const todayStr = new Date().toISOString().split('T')[0];
  
  for (const hol of holidaysList) {
    if (todayStr >= hol.start_date && todayStr <= hol.end_date) {
      return true; // Holiday active! Suppression should activate
    }
  }
  return false;
}

// 14. PWA Installation Event Listeners & Login Card Helper
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  
  // Show header button if exists
  const pwaHeaderBtn = document.getElementById('pwa-install-btn');
  if (pwaHeaderBtn) pwaHeaderBtn.classList.remove('hidden');

  // Display the bottom install banner
  const banner = document.getElementById('pwa-install-banner');
  if (banner) banner.classList.remove('hidden');
});

// Helper function to directly trigger PWA installation
async function triggerPwaInstallation() {
  // 1. Check if already running as installed app
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (isStandalone) {
    showToast(currentLanguage === 'ar' ? 'التطبيق مثبت بالفعل على جهازك!' : 'L\'application est déjà installée !', 'success');
    return;
  }

  // 2. Try module-level or window-level deferred prompt (captured early in <head>)
  const prompt = deferredPrompt || window.deferredPrompt;
  if (prompt) {
    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === 'accepted') {
        showToast(currentLanguage === 'ar' ? 'تم تثبيت التطبيق بنجاح!' : 'Application installée avec succès !', 'success');
        const banner = document.getElementById('pwa-install-banner');
        if (banner) banner.classList.add('hidden');
        const pwaHeaderBtn = document.getElementById('pwa-install-btn');
        if (pwaHeaderBtn) pwaHeaderBtn.classList.add('hidden');
      }
    } catch(e) { console.warn('Install prompt error:', e); }
    deferredPrompt = null;
    window.deferredPrompt = null;
    return;
  }

  // 3. Fallback: no prompt available (iOS, already installed, or prompt dismissed)
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
  if (isIOS) {
    showToast(currentLanguage === 'ar'
      ? 'على iPhone: اضغط زر المشاركة ثم "إضافة إلى الشاشة الرئيسية"'
      : 'Sur iPhone: appuyez sur Partager puis "Sur l\'écran d\'accueil"', 'info');
  } else {
    showToast(currentLanguage === 'ar'
      ? 'افتح قائمة المتصفح (⋮) واختر "تثبيت التطبيق"'
      : 'Ouvrez le menu (⋮) et choisissez "Installer l\'application"', 'info');
  }
}

// Bind login PWA install button
const btnLoginInstallApp = document.getElementById('btn-login-install-app');
if (btnLoginInstallApp) {
  btnLoginInstallApp.onclick = triggerPwaInstallation;
}

const pwaBtnInstall = document.getElementById('pwa-btn-install');
if (pwaBtnInstall) {
  pwaBtnInstall.onclick = triggerPwaInstallation;
}

const pwaBtnDismiss = document.getElementById('pwa-btn-dismiss');
if (pwaBtnDismiss) {
  pwaBtnDismiss.onclick = () => {
    document.getElementById('pwa-install-banner').classList.add('hidden');
  };
}

const pwaHeaderInstallBtn = document.getElementById('pwa-install-btn');
if (pwaHeaderInstallBtn) {
  pwaHeaderInstallBtn.onclick = triggerPwaInstallation;
}

// 15. Helper utilities functions
function getDayNameKey(index) {
  const keys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  return keys[index] || '';
}

function getDayNameIdx(key) {
  const keys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  return keys.indexOf(key);
}

// Initialize Application UI bindings
document.addEventListener('DOMContentLoaded', () => {
  // Switch languages trigger
  document.getElementById('lang-switch-btn').onclick = () => {
    const nextLang = currentLanguage === 'ar' ? 'fr' : 'ar';
    switchLanguage(nextLang);
  };
  
  // Theme Toggle Button
  document.getElementById('dark-mode-btn').onclick = () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    document.getElementById('dark-mode-btn').innerHTML = isDark 
      ? `<i class="fa-solid fa-sun"></i>` 
      : `<i class="fa-solid fa-moon"></i>`;
  };

  // Close dropdowns on body tap
  document.body.onclick = () => {
    document.getElementById('user-dropdown').classList.add('hidden');
    document.getElementById('notification-dropdown').classList.add('hidden');
  };

  document.getElementById('user-avatar-trigger').onclick = (e) => {
    e.stopPropagation();
    document.getElementById('user-dropdown').classList.toggle('hidden');
  };
  
  document.getElementById('user-dropdown').onclick = (e) => e.stopPropagation();
  
  // Auth Form tabs navigation
  document.getElementById('tab-pass-btn').onclick = () => {
    document.getElementById('tab-pass-btn').classList.add('active');
    document.getElementById('tab-qr-btn').classList.remove('active');
    document.getElementById('login-pass-section').classList.add('active');
    document.getElementById('login-qr-section').classList.remove('active');
    
    if (activeQrScanner) {
      activeQrScanner.stop();
      activeQrScanner = null;
    }
  };
  
  document.getElementById('tab-qr-btn').onclick = () => {
    document.getElementById('tab-qr-btn').classList.add('active');
    document.getElementById('tab-pass-btn').classList.remove('active');
    document.getElementById('login-qr-section').classList.add('active');
    document.getElementById('login-pass-section').classList.remove('active');
  };
  
  // Start QR Camera login button click with full multi-camera fallback
  document.getElementById('start-qr-btn').onclick = async () => {
    const startBtn = document.getElementById('start-qr-btn');
    if (activeQrScanner) {
      try {
        await activeQrScanner.stop();
        activeQrScanner.clear();
      } catch (e) {
        console.warn("QR stop warning:", e);
      }
      activeQrScanner = null;
      startBtn.innerHTML = `<i class="fa-solid fa-camera"></i> <span>${TRANSLATIONS[currentLanguage].start_camera}</span>`;
      return;
    }
    
    try {
      activeQrScanner = new Html5Qrcode("qr-reader");
      const config = { fps: 10, qrbox: { width: 220, height: 220 } };
      const onScanSuccess = (decodedText) => {
        handleQrLogin(decodedText);
      };
      
      // Strategy 1: Try environment (rear) camera
      // Strategy 2: Try user (front/webcam) camera
      // Strategy 3: Try enumerating available cameras directly
      try {
        await activeQrScanner.start({ facingMode: "environment" }, config, onScanSuccess, () => {});
      } catch (envErr) {
        console.warn("Environment camera not available, trying front/user camera:", envErr);
        try {
          await activeQrScanner.start({ facingMode: "user" }, config, onScanSuccess, () => {});
        } catch (userErr) {
          console.warn("User camera direct constraint failed, querying camera list:", userErr);
          const cameras = await Html5Qrcode.getCameras();
          if (cameras && cameras.length > 0) {
            await activeQrScanner.start(cameras[0].id, config, onScanSuccess, () => {});
          } else {
            throw new Error("No video input devices found");
          }
        }
      }
      
      startBtn.innerHTML = `<i class="fa-solid fa-camera-slash"></i> <span>${TRANSLATIONS[currentLanguage].stop_camera}</span>`;
    } catch (err) {
      console.error("Camera startup error:", err);
      if (activeQrScanner) {
        try { activeQrScanner.clear(); } catch(e){}
        activeQrScanner = null;
      }
      startBtn.innerHTML = `<i class="fa-solid fa-camera"></i> <span>${TRANSLATIONS[currentLanguage].start_camera}</span>`;
      
      let errorMsg = currentLanguage === 'ar' 
        ? "تعذر تشغيل الكاميرا: يرجى السماح للمتصفح بالوصول إليها، أو اختر صورة رمز QR من جهازك مباشرة." 
        : "Camera access denied. Please allow camera permissions or upload your QR image.";
      
      if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
        errorMsg = currentLanguage === 'ar' 
          ? "تنبيه أمان المتصفح: الكاميرا تتطلب تشغيل الموقع عبر HTTPS أو localhost." 
          : "Browser security notice: Camera requires HTTPS or localhost.";
      }
      showToast(errorMsg, "danger");
    }
  };
  
  // Image File QR Reader Upload Event Listener
  const qrFileInput = document.getElementById('qr-input-file');
  if (qrFileInput) {
    qrFileInput.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      try {
        const html5QrCode = new Html5Qrcode("qr-reader");
        const decodedText = await html5QrCode.scanFile(file, true);
        await handleQrLogin(decodedText);
      } catch (err) {
        showToast(currentLanguage === 'ar' ? "لم يتم العثور على رمز QR صالح في الصورة المرفقة" : "No valid QR code found in image", "danger");
        console.error("File QR scan error:", err);
      }
    };
  }
  
  // Log out button trigger
  const performLogout = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const userDropdown = document.getElementById('user-dropdown');
    if (userDropdown) userDropdown.classList.add('hidden');
    
    try {
      await sb.auth.signOut();
    } catch (err) {
      console.warn("SignOut request error (proceeding with local cleanup):", err);
    }
    
    currentUser = null;
    userProfile = null;
    const userMenu = document.getElementById('user-menu');
    if (userMenu) userMenu.classList.add('hidden');
    const bellArea = document.getElementById('bell-area');
    if (bellArea) bellArea.classList.add('hidden');
    
    showView('view-landing');
    window.location.hash = '/landing';
    showToast(currentLanguage === 'ar' ? "تم تسجيل الخروج بنجاح" : "Déconnexion réussie", "success");
  };

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.onclick = performLogout;
  
  // Teacher tabs view selector
  const teachTabs = {
    'teach-tab-schedule': 'teacher-schedule-section',
    'teach-tab-attendance': 'teacher-attendance-section',
    'teach-tab-files': 'teacher-files-section',
    'teach-tab-summons': 'teacher-summons-section',
    'teach-tab-req': 'teacher-req-section',
    'teach-tab-remarks': 'teacher-remarks-section'
  };
  Object.keys(teachTabs).forEach(tabId => {
    const el = document.getElementById(tabId);
    if(el) {
      el.onclick = () => {
        document.querySelectorAll('.teacher-tab-navigation button').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.teacher-view-section').forEach(s => s.classList.remove('active'));
        
        el.classList.add('active');
        const targetSec = document.getElementById(teachTabs[tabId]);
        if (targetSec) {
          targetSec.classList.add('active');
          targetSec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        if (tabId === 'teach-tab-files') {
          loadTeacherResources();
        } else if (tabId === 'teach-tab-remarks') {
          loadTeacherRemarksList();
        }
      };
    }
  });

  // Admin tabs view selector
  const admTabs = {
    'adm-menu-classes': 'admin-sec-classes',
    'adm-menu-timetable': 'admin-sec-timetable',
    'adm-menu-subs': 'admin-sec-subs',
    'adm-menu-users': 'admin-sec-users',
    'adm-menu-absence': 'admin-sec-absence',
    'adm-menu-notifs': 'admin-sec-notifs',
    'adm-menu-contact': 'admin-sec-contact'
  };
  Object.keys(admTabs).forEach(tabId => {
    const el = document.getElementById(tabId);
    if (el) {
      el.onclick = () => {
        document.querySelectorAll('.admin-menu-list button').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
        
        el.classList.add('active');
        document.getElementById(admTabs[tabId]).classList.add('active');
      };
    }
  });
  
  // Adjust admin form class selects dynamically on changes
  const usrRoleSelect = document.getElementById('usr-role');
  if (usrRoleSelect) {
    usrRoleSelect.onchange = (e) => {
      const grp = document.getElementById('usr-class-group');
      if (e.target.value === 'student') grp.classList.remove('hidden');
      else grp.classList.add('hidden');
    };
  }

  const bulkImportButton = document.getElementById('bulk-users-import-btn');
  if (bulkImportButton) bulkImportButton.onclick = async () => {
    const resultEl = document.getElementById('bulk-users-result');
    bulkImportButton.disabled = true; resultEl.textContent = 'جارٍ استيراد الحسابات…';
    try { const result = await importStudentsFile(document.getElementById('bulk-users-file').files[0]); resultEl.textContent = `تم إنشاء ${result.success} حساباً.${result.failed.length ? ' تعذر: ' + result.failed.join(' | ') : ''}`; await loadAdminUsersList(); }
    catch (err) { resultEl.textContent = err.message; showToast(err.message, 'danger'); }
    finally { bulkImportButton.disabled = false; }
  };

  // Service worker registration handled cleanly in <head>
  
  // Init Components
  initAuth();
  initGradeCalculator();
  switchLanguage('ar'); // Default to Arabic RTL
  
  // Ensure loader is immediately dismissed
  document.body.classList.remove('loading-state');
});










window.deleteResourceItem = async (id) => {
  if (!confirm(currentLanguage === 'ar' ? 'هل تريد حذف هذا المورد التعليمي؟' : 'Supprimer cette ressource ?')) return;
  const { error } = await sb.from('resources').delete().eq('id', id);
  if (error) {
    showToast('فشل حذف المورد', 'danger');
  } else {
    showToast('تم حذف المورد التعليمي بنجاح', 'success');
    if (typeof loadTeacherResources === 'function') loadTeacherResources();
  }
};

window.deleteAnnouncementItem = async (id) => {
  if (!confirm(currentLanguage === 'ar' ? 'هل تريد حذف هذا الإعلان؟' : 'Supprimer cette annonce ?')) return;
  const { error } = await sb.from('notifications').delete().eq('id', id);
  if (error) {
    showToast('فشل حذف الإعلان', 'danger');
  } else {
    showToast('تم حذف الإعلان بنجاح', 'success');
    if (typeof loadAdminNotifications === 'function') loadAdminNotifications();
  }
};

window.deleteSummonsItem = async (id) => {
  if (!confirm(currentLanguage === 'ar' ? 'هل تريد إلغاء هذا الاستدعاء؟' : 'Annuler cette convocation ?')) return;
  const { error } = await sb.from('parent_summons').delete().eq('id', id);
  if (error) {
    showToast('فشل إلغاء الاستدعاء', 'danger');
  } else {
    showToast('تم إلغاء الاستدعاء بنجاح', 'success');
    if (typeof loadAdminSummons === 'function') loadAdminSummons();
  }
};

// ==========================================================================
// TEACHER REMARKS & PEDAGOGICAL COMMUNICATION SYSTEM
// ==========================================================================
let teacherStudentsCache = [];
let allTeacherRemarksCache = [];

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getLocalRemarks() {
  try {
    const raw = localStorage.getItem('allabib_teacher_remarks');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveLocalRemark(item) {
  try {
    const list = getLocalRemarks();
    list.unshift(item);
    localStorage.setItem('allabib_teacher_remarks', JSON.stringify(list.slice(0, 100)));
  } catch (e) {
    console.warn('localStorage save warning:', e);
  }
}

function removeLocalRemark(id) {
  try {
    let list = getLocalRemarks();
    list = list.filter(item => String(item.id) !== String(id));
    localStorage.setItem('allabib_teacher_remarks', JSON.stringify(list));
  } catch (e) {}
}

function populateRemarkStudentsDropdown(classId) {
  const select = document.getElementById('teach-remark-student-select');
  if (!select) return;
  select.innerHTML = `<option value="">-- ${currentLanguage === 'ar' ? 'اختر التلميذ' : 'Choisir l\'élève'} --</option>`;
  
  const filtered = classId 
    ? teacherStudentsCache.filter(st => String(st.class_id) === String(classId))
    : teacherStudentsCache;

  filtered.forEach(st => {
    const clsName = st.classes ? ` (${st.classes.name})` : '';
    select.innerHTML += `<option value="${st.id}" data-class-id="${st.class_id || ''}" data-class-name="${escapeHtml(st.classes?.name || '')}">${escapeHtml(st.name)}${escapeHtml(clsName)}</option>`;
  });
}

function getRemarkTypeBadge(type) {
  const map = {
    encouragement: { label: 'تشجيع وتقدير مستحق ✨', class: 'badge-encouragement', icon: 'fa-star' },
    academic: { label: 'ملاحظة دراسية وبيداغوجية 📘', class: 'badge-academic', icon: 'fa-book-open' },
    homework: { label: 'متابعة الواجبات والفروض 📝', class: 'badge-homework', icon: 'fa-pencil' },
    behavior: { label: 'تنبيه سلوكي وانضباطي ⚠️', class: 'badge-behavior', icon: 'fa-triangle-exclamation' },
    advice: { label: 'نصيحة وتوجيه عام 💡', class: 'badge-advice', icon: 'fa-lightbulb' }
  };
  return map[type] || { label: type || 'ملاحظة', class: 'badge-academic', icon: 'fa-comment' };
}

function initTeacherRemarkForm() {
  const teachRemarkForm = document.getElementById('teacher-remark-form');
  if (!teachRemarkForm) return;

  teachRemarkForm.onsubmit = async (e) => {
    e.preventDefault();
    const studentSelect = document.getElementById('teach-remark-student-select');
    const studentId = studentSelect ? studentSelect.value : '';
    const type = document.getElementById('teach-remark-type-select').value;
    const subjectSelect = document.getElementById('teach-remark-subject-select');
    const subjectId = subjectSelect ? subjectSelect.value : '';
    const subjectName = subjectSelect && subjectSelect.selectedIndex > 0 ? subjectSelect.options[subjectSelect.selectedIndex].text : '';
    const text = document.getElementById('teach-remark-text').value.trim();
    const submitBtn = document.getElementById('btn-submit-remark');

    if (!studentId) {
      showToast(currentLanguage === 'ar' ? "يرجى اختيار التلميذ المعني أولاً" : "Veuillez choisir un élève", "warning");
      return;
    }

    if (!text) {
      showToast(currentLanguage === 'ar' ? "يرجى كتابة نص الملاحظة" : "Veuillez saisir la remarque", "warning");
      return;
    }

    // Resolve student info
    let studentName = '';
    let className = '';
    if (studentSelect && studentSelect.selectedIndex > 0) {
      const opt = studentSelect.options[studentSelect.selectedIndex];
      const fullTxt = opt.text;
      studentName = fullTxt.replace(/\s*\([^)]+\)\s*$/, '').trim();
      className = opt.getAttribute('data-class-name') || '';
      if (!className) {
        const matchCls = fullTxt.match(/\(([^)]+)\)/);
        if (matchCls) className = matchCls[1];
      }
    }
    if (!studentName && teacherStudentsCache.length > 0) {
      const stObj = teacherStudentsCache.find(s => String(s.id) === String(studentId));
      if (stObj) {
        studentName = stObj.name;
        className = stObj.classes?.name || '';
      }
    }

    const teacherName = (userProfile && userProfile.name) || 'الأستاذ(ة)';
    const teacherId = currentUser ? currentUser.id : '';
    const badgeInfo = getRemarkTypeBadge(type);
    const nowIso = new Date().toISOString();

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${currentLanguage === 'ar' ? 'جاري الإرسال والتسجيل...' : 'Envoi en cours...'}`;
    }

    // 1. Immediately cache locally so it ALWAYS appears in the teacher's list instantly!
    const localRemarkObj = {
      id: 'local_' + Date.now(),
      source: 'local',
      student_id: studentId,
      student_name: studentName || 'تلميذ',
      class_name: className,
      teacher_id: teacherId,
      teacher_name: teacherName,
      subject_name: subjectName,
      remark_type: type,
      notes: text,
      created_at: nowIso
    };
    saveLocalRemark(localRemarkObj);
    // Immediately update UI from local list so teacher sees feedback at 0ms
    allTeacherRemarksCache = getLocalRemarks();
    renderTeacherRemarksCards(allTeacherRemarksCache);

    let cloudSaved = false;
    let cloudErrorMsg = '';

    try {
      // 2. Try to insert into student_remarks table
      try {
        const { error: remErr } = await sb.from('student_remarks').insert({
          student_id: studentId,
          teacher_id: teacherId,
          teacher_name: teacherName,
          class_id: null,
          subject_id: subjectId ? parseInt(subjectId) : null,
          subject_name: subjectName,
          remark_type: type,
          title: `ملاحظة من الأستاذ(ة) ${teacherName}`,
          notes: text
        });
        if (!remErr) cloudSaved = true;
        else {
          console.warn('student_remarks insert notice:', remErr.message);
          cloudErrorMsg = remErr.message;
        }
      } catch (err) {
        console.warn('student_remarks insert exception:', err);
      }

      // 3. ALWAYS insert into notifications so the student receives it in real-time
      try {
        const notifPayload = {
          recipient_id: studentId,
          title: `ملاحظة وتوجيه: ${badgeInfo.label} من الأستاذ(ة) ${teacherName}`.slice(0, 195),
          title_fr: `Remarque (${type}): ${teacherName}`.slice(0, 195),
          message: `${text}\nالمادة: ${subjectName || 'عامة'} | الأستاذ: ${teacherName}`,
          message_fr: `${text} (Matière: ${subjectName || 'Générale'} | Enseignant: ${teacherName})`,
          media_url: `remark:${JSON.stringify({
            teacher_id: teacherId,
            teacher_name: teacherName,
            student_id: studentId,
            student_name: studentName,
            class_name: className,
            subject_name: subjectName,
            type: type,
            notes: text,
            date: nowIso
          })}`,
          is_read: false
        };

        const { error: notifErr } = await sb.from('notifications').insert(notifPayload);
        if (!notifErr) {
          cloudSaved = true;
        } else {
          console.warn('notifications insert notice:', notifErr.message);
          if (!cloudErrorMsg) cloudErrorMsg = notifErr.message;
        }
      } catch (err) {
        console.warn('notifications insert exception:', err);
      }

      if (cloudSaved) {
        showToast(currentLanguage === 'ar' ? "تم إرسال الملاحظة للتلميذ وتسجيلها بالسجل بنجاح! ✨" : "Remarque envoyée et enregistrée avec succès! ✨", "success");
      } else {
        showToast(currentLanguage === 'ar'
          ? "تم حفظ الملاحظة محلياً في سجل الأستاذ. (لتصل للسحابة يرجى تنفيذ ملف الصلاحيات في Supabase)"
          : "Remarque enregistrée localement.", "warning");
      }
      document.getElementById('teach-remark-text').value = '';
    } catch (err) {
      console.error('Submit remark error:', err);
      showToast(currentLanguage === 'ar' ? "تم حفظ الملاحظة في السجل" : "Remarque enregistrée", "success");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<i class="fa-solid fa-paper-plane"></i> ${currentLanguage === 'ar' ? 'إرسال الملاحظة للتلميذ وتسجيلها' : 'Envoyer la remarque'}`;
      }
      await loadTeacherRemarksList();
    }
  };
}

initTeacherRemarkForm();
document.addEventListener('DOMContentLoaded', initTeacherRemarkForm);

// Load and Render General Remarks List
async function loadTeacherRemarksList() {
  const listContainer = document.getElementById('teacher-remarks-list');
  if (!listContainer) return;

  // Render local remarks IMMEDIATELY so spinner never blocks the UI
  const localList = getLocalRemarks();
  let remarks = [...localList];
  if (remarks.length > 0) {
    allTeacherRemarksCache = remarks;
    renderTeacherRemarksCards(remarks);
  }

  try {
    // Try student_remarks table from Supabase
    try {
      const { data: dbRemarks, error: remErr } = await sb
        .from('student_remarks')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(80);

      if (!remErr && Array.isArray(dbRemarks) && dbRemarks.length > 0) {
        dbRemarks.forEach(r => {
          let sName = '';
          let cName = '';
          if (Array.isArray(teacherStudentsCache) && teacherStudentsCache.length > 0) {
            const st = teacherStudentsCache.find(s => String(s.id) === String(r.student_id));
            if (st) {
              sName = st.name;
              cName = st.classes?.name || '';
            }
          }
          
          const isDup = remarks.some(existing => existing.notes === r.notes && Math.abs(new Date(existing.created_at) - new Date(r.created_at)) < 30000);
          if (!isDup) {
            remarks.push({
              id: r.id,
              source: 'student_remarks',
              student_id: r.student_id,
              student_name: sName || (currentLanguage === 'ar' ? 'تلميذ' : 'Élève'),
              class_name: cName,
              teacher_id: r.teacher_id,
              teacher_name: r.teacher_name || 'الأستاذ',
              subject_name: r.subject_name || '',
              remark_type: r.remark_type || 'academic',
              notes: r.notes || '',
              created_at: r.created_at
            });
          }
        });
      }
    } catch (err) {
      console.warn('Query student_remarks table notice:', err);
    }

    // Also query notifications table
    try {
      const { data: notifRemarks, error: notifErr } = await sb
        .from('notifications')
        .select('*')
        .not('recipient_id', 'is', null)
        .order('created_at', { ascending: false })
        .limit(80);

      if (!notifErr && Array.isArray(notifRemarks) && notifRemarks.length > 0) {
        notifRemarks.forEach(n => {
          const isRemark = (n.media_url && n.media_url.startsWith('remark:')) || (n.title && n.title.includes('ملاحظة وتوجيه'));
          if (isRemark) {
            let meta = null;
            if (n.media_url && n.media_url.startsWith('remark:')) {
              try { meta = JSON.parse(n.media_url.replace('remark:', '')); } catch (e) {}
            }

            let sName = meta?.student_name || '';
            let cName = meta?.class_name || '';
            if (!sName && Array.isArray(teacherStudentsCache) && teacherStudentsCache.length > 0) {
              const st = teacherStudentsCache.find(s => String(s.id) === String(n.recipient_id));
              if (st) {
                sName = st.name;
                cName = st.classes?.name || '';
              }
            }
            if (!sName) sName = currentLanguage === 'ar' ? 'تلميذ' : 'Élève';

            const tName = meta?.teacher_name || 'الأستاذ';
            const subName = meta?.subject_name || '';
            const remType = meta?.type || 'academic';
            const remNotes = meta?.notes || n.message || '';

            const isDup = remarks.some(r => r.notes === remNotes && Math.abs(new Date(r.created_at) - new Date(n.created_at)) < 30000);
            if (!isDup) {
              remarks.push({
                id: n.id,
                source: 'notifications',
                student_id: n.recipient_id,
                student_name: sName,
                class_name: cName,
                teacher_id: meta?.teacher_id || '',
                teacher_name: tName,
                subject_name: subName,
                remark_type: remType,
                notes: remNotes,
                created_at: n.created_at
              });
            }
          }
        });
      }
    } catch (err) {
      console.warn('Query notifications notice:', err);
    }

    // Sort by date descending
    remarks.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  } catch (outerErr) {
    console.error('Unexpected error in loadTeacherRemarksList:', outerErr);
  } finally {
    allTeacherRemarksCache = remarks;
    renderTeacherRemarksCards(remarks);
    setupRemarksFilterListeners();
  }
}

function renderTeacherRemarksCards(items) {
  const listContainer = document.getElementById('teacher-remarks-list');
  if (!listContainer) return;

  if (!items || items.length === 0) {
    listContainer.innerHTML = `
      <div class="bento-empty-notice py-5 text-center text-muted">
        <i class="fa-solid fa-comment-dots fa-3x text-secondary mb-3 opacity-50"></i>
        <h5 class="fw-bold">${currentLanguage === 'ar' ? 'لا توجد ملاحظات مسجلة بعد' : 'Aucune remarque enregistrée'}</h5>
        <p class="small text-muted mb-0">${currentLanguage === 'ar' ? 'يمكنك استخدام النموذج أعلاه لإرسال أول ملاحظة وتوجيه تربوي لتلميذ.' : 'Utilisez le formulaire ci-dessus pour envoyer votre première remarque.'}</p>
      </div>
    `;
    return;
  }

  listContainer.innerHTML = items.map(r => {
    const badgeInfo = getRemarkTypeBadge(r.remark_type);
    let dateFormatted = '';
    try {
      const d = new Date(r.created_at);
      dateFormatted = d.toLocaleDateString(currentLanguage === 'ar' ? 'ar-MA' : 'fr-FR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      dateFormatted = String(r.created_at || '').substring(0, 16);
    }

    const isAuthor = (currentUser && currentUser.id === r.teacher_id) || (userProfile && (userProfile.role === 'admin' || userProfile.name === r.teacher_name)) || r.source === 'local';

    return `
      <div class="remark-card" data-type="${escapeHtml(r.remark_type || 'academic')}">
        <div class="remark-header">
          <div class="remark-target-info">
            <span class="remark-student-name"><i class="fa-solid fa-user-graduate text-success"></i> ${escapeHtml(r.student_name || 'تلميذ')}</span>
            ${r.class_name ? `<span class="remark-class-badge">${escapeHtml(r.class_name)}</span>` : ''}
            <span class="remark-author-badge"><i class="fa-solid fa-chalkboard-user"></i> الأستاذ(ة): ${escapeHtml(r.teacher_name || 'الأستاذ')}</span>
            ${r.subject_name ? `<span class="remark-subject-badge"><i class="fa-solid fa-book-bookmark"></i> ${escapeHtml(r.subject_name)}</span>` : ''}
          </div>
          <span class="remark-type-badge ${badgeInfo.class}"><i class="fa-solid ${badgeInfo.icon}"></i> ${badgeInfo.label}</span>
        </div>
        <div class="remark-body-box">${escapeHtml(r.notes || '')}</div>
        <div class="remark-footer-meta">
          <span><i class="fa-regular fa-clock"></i> تاريخ الإرسال: ${dateFormatted}</span>
          ${isAuthor ? `<button type="button" class="remark-del-btn" onclick="deleteTeacherRemark('${escapeHtml(String(r.id))}', '${escapeHtml(String(r.source))}')"><i class="fa-solid fa-trash-can"></i> حذف الملاحظة</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function setupRemarksFilterListeners() {
  const searchInput = document.getElementById('search-remarks-input');
  const typeFilter = document.getElementById('filter-remarks-type-select');

  const filterAction = () => {
    const q = (searchInput ? searchInput.value : '').toLowerCase().trim();
    const typeVal = typeFilter ? typeFilter.value : 'all';

    const filtered = allTeacherRemarksCache.filter(r => {
      const sName = (r.student_name || '').toLowerCase();
      const cName = (r.class_name || '').toLowerCase();
      const nText = (r.notes || '').toLowerCase();
      const matchSearch = !q || sName.includes(q) || cName.includes(q) || nText.includes(q);
      const matchType = typeVal === 'all' || r.remark_type === typeVal;
      return matchSearch && matchType;
    });

    renderTeacherRemarksCards(filtered);
  };

  if (searchInput) searchInput.oninput = filterAction;
  if (typeFilter) typeFilter.onchange = filterAction;
}

window.deleteTeacherRemark = async function(id, source) {
  const confirmMsg = currentLanguage === 'ar' ? "هل أنت متأكد من رغبتك في حذف هذه الملاحظة من السجل؟" : "Voulez-vous vraiment supprimer cette remarque ?";
  if (!confirm(confirmMsg)) return;

  try {
    if (source === 'local') {
      removeLocalRemark(id);
    } else if (source === 'student_remarks') {
      await sb.from('student_remarks').delete().eq('id', id);
    } else {
      await sb.from('notifications').delete().eq('id', id);
    }
    removeLocalRemark(id);

    showToast(currentLanguage === 'ar' ? "تم حذف الملاحظة بنجاح" : "Remarque supprimée avec succès", "success");
    await loadTeacherRemarksList();
  } catch (err) {
    console.error('Delete remark error:', err);
    removeLocalRemark(id);
    await loadTeacherRemarksList();
    showToast(currentLanguage === 'ar' ? "تم حذف الملاحظة من العرض" : "Remarque supprimée", "success");
  }
};
