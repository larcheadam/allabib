-- schema.sql
-- قاعدة البيانات لمؤسسة اللبيب (Etablissement Allabib)
-- تدعم الجداول الأساسية لمنظومة إدارة الغياب، استعمالات الزمن، استدعاءات أولياء الأمور، الامتحانات والملفات.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. جدول المستويات الدراسية (Academic Levels)
CREATE TABLE IF NOT EXISTS levels (
    id SERIAL PRIMARY KEY,
    name_ar VARCHAR(100) NOT NULL,
    name_fr VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. جدول الأقسام الدراسية (Classes)
CREATE TABLE IF NOT EXISTS classes (
    id SERIAL PRIMARY KEY,
    level_id INT REFERENCES levels(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. جدول الحسابات والملفات الشخصية للمستخدمين (Profiles)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255),
    role VARCHAR(20) CHECK (role IN ('admin', 'teacher', 'student')) NOT NULL,
    class_id INT REFERENCES classes(id) ON DELETE SET NULL,
    qr_code_token VARCHAR(255) UNIQUE,
    phone_number VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email VARCHAR(255);
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone_number VARCHAR(50);
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS qr_code_token VARCHAR(255);

-- 4. جدول المواد الدراسية (Subjects)
CREATE TABLE IF NOT EXISTS subjects (
    id SERIAL PRIMARY KEY,
    name_ar VARCHAR(100) NOT NULL,
    name_fr VARCHAR(100) NOT NULL,
    coefficient INT DEFAULT 1,
    level_id INT REFERENCES levels(id) ON DELETE CASCADE
);

-- 5. جدول الاستعمال الزمني الشامل (Timetable Slots)
CREATE TABLE IF NOT EXISTS timetables (
    id SERIAL PRIMARY KEY,
    class_id INT REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
    subject_id INT REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
    teacher_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    day_of_week INT CHECK (day_of_week BETWEEN 0 AND 6) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room_number VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT chk_time_order CHECK (start_time < end_time)
);

-- 6. جدول التعديلات، الإلغاءات والتعويضات الحصصية (Session Substitutions & Adjustments)
CREATE TABLE IF NOT EXISTS session_substitutions (
    id SERIAL PRIMARY KEY,
    timetable_id INT REFERENCES timetables(id) ON DELETE CASCADE NOT NULL,
    date DATE NOT NULL,
    status VARCHAR(20) CHECK (status IN ('cancelled', 'substituted', 'room_changed')) NOT NULL,
    substitute_teacher_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    new_room_number VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. جدول تسجيل الحضور والغياب (Attendance)
CREATE TABLE IF NOT EXISTS attendance (
    id SERIAL PRIMARY KEY,
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    class_id INT REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
    timetable_id INT REFERENCES timetables(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    status VARCHAR(20) CHECK (status IN ('present', 'absent', 'late')) NOT NULL,
    justified BOOLEAN DEFAULT FALSE NOT NULL,
    justification_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. جدول استدعاءات أولياء الأمور (Parent Summons)
CREATE TABLE IF NOT EXISTS parent_summons (
    id SERIAL PRIMARY KEY,
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    reason TEXT NOT NULL,
    reason_fr TEXT NOT NULL,
    status VARCHAR(20) CHECK (status IN ('pending', 'acknowledged')) DEFAULT 'pending' NOT NULL,
    date_issued DATE DEFAULT CURRENT_DATE NOT NULL,
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. جدول الملفات والموارد والدروس المرفوعة (School Resources)
CREATE TABLE IF NOT EXISTS resources (
    id SERIAL PRIMARY KEY,
    class_id INT REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
    teacher_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    subject_id INT REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(200) NOT NULL,
    file_url TEXT NOT NULL,
    file_type VARCHAR(20) DEFAULT 'pdf' NOT NULL,
    file_public_id VARCHAR(255) DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.resources ALTER COLUMN file_public_id DROP NOT NULL;
ALTER TABLE public.resources DROP CONSTRAINT IF EXISTS resources_file_type_check;

-- 10. جدول الإشعارات والإعلانات (Notifications & Announcements)
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    recipient_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    title_fr VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    message_fr TEXT NOT NULL,
    media_url TEXT,
    video_url TEXT,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS media_url TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS video_url TEXT;

-- 11. جدول مواعيد الاختيارات والامتحانات المبرمجة (Programmed Exam Schedules)
CREATE TABLE IF NOT EXISTS exam_schedules (
    id SERIAL PRIMARY KEY,
    class_id INT REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
    subject_id INT REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
    teacher_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(200) NOT NULL,
    exam_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room_number VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. جدول إعدادات العطل المدرسية
CREATE TABLE IF NOT EXISTS school_holidays (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 13. جدول معلومات التواصل الإداري
CREATE TABLE IF NOT EXISTS school_contact_info (
    id INT PRIMARY KEY DEFAULT 1,
    phone_1 VARCHAR(50) DEFAULT '0537-000000',
    phone_2 VARCHAR(50) DEFAULT '0661-000000',
    email VARCHAR(100) DEFAULT 'contact@allabib.ma',
    address_ar TEXT DEFAULT 'شارع المدارس، الحي الإداري، المغرب',
    address_fr TEXT DEFAULT 'Avenue des Ecoles, Quartier Administratif, Maroc',
    working_hours_ar TEXT DEFAULT 'من الإثنين إلى الجمعة: 8:00 - 18:00 | السبت: 8:00 - 12:00',
    working_hours_fr TEXT DEFAULT 'Lundi au Vendredi: 8:00 - 18:00 | Samedi: 8:00 - 12:00',
    assistance_msg_ar TEXT DEFAULT 'إذا واجهتكم أي مشكلة تواصلوا مع إدارة مؤسستكم',
    assistance_msg_fr TEXT DEFAULT 'Si vous rencontrez un problème, veuillez contacter l''administration de votre établissement',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

INSERT INTO school_contact_info (id, phone_1, phone_2, email, address_ar, address_fr, working_hours_ar, working_hours_fr, assistance_msg_ar, assistance_msg_fr)
VALUES (1, '0537-000000', '0661-000000', 'contact@allabib.ma', 'شارع المدارس، الحي الإداري، المغرب', 'Avenue des Ecoles, Quartier Administratif, Maroc', 'من الإثنين إلى الجمعة: 8:00 - 18:00 | السبت: 8:00 - 12:00', 'Lundi au Vendredi: 8:00 - 18:00 | Samedi: 8:00 - 12:00', 'إذا واجهتكم أي مشكلة تواصلوا مع إدارة مؤسستكم', 'Si vous rencontrez un problème, veuillez contacter l''administration de votre établissement')
ON CONFLICT (id) DO NOTHING;

-- 14. دوال التحقق وسياسات الحماية وقواعد الوصول الصارمة (Strict RLS Policies)

-- تفعيل RLS على جميع الجداول
ALTER TABLE levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE timetables ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_substitutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_summons ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE school_holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE school_contact_info ENABLE ROW LEVEL SECURITY;

-- دوال للتحقق من الصلاحيات بأمان وتفادي الـ Recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.is_teacher()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'teacher'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_teacher() TO authenticated, anon;

-- حذف السياسات القديمة غير الآمنة
DROP POLICY IF EXISTS "Univ access levels" ON levels;
DROP POLICY IF EXISTS "Univ access classes" ON classes;
DROP POLICY IF EXISTS "Univ access profiles" ON profiles;
DROP POLICY IF EXISTS "Univ access subjects" ON subjects;
DROP POLICY IF EXISTS "Univ access timetables" ON timetables;
DROP POLICY IF EXISTS "Univ access substitutions" ON session_substitutions;
DROP POLICY IF EXISTS "Univ access attendance" ON attendance;
DROP POLICY IF EXISTS "Univ access summons" ON parent_summons;
DROP POLICY IF EXISTS "Univ access resources" ON resources;
DROP POLICY IF EXISTS "Univ access notifications" ON notifications;
DROP POLICY IF EXISTS "Univ access holidays" ON school_holidays;
DROP POLICY IF EXISTS "Univ access exams" ON exam_schedules;
DROP POLICY IF EXISTS "Univ access contact" ON school_contact_info;

-- حذف أي سياسات سابقة لإعادة البناء بنظافة
DROP POLICY IF EXISTS "levels_read" ON levels;
DROP POLICY IF EXISTS "levels_admin_all" ON levels;
DROP POLICY IF EXISTS "classes_read" ON classes;
DROP POLICY IF EXISTS "classes_admin_all" ON classes;
DROP POLICY IF EXISTS "subjects_read" ON subjects;
DROP POLICY IF EXISTS "subjects_admin_all" ON subjects;
DROP POLICY IF EXISTS "contact_read" ON school_contact_info;
DROP POLICY IF EXISTS "contact_admin_update" ON school_contact_info;
DROP POLICY IF EXISTS "holidays_read" ON school_holidays;
DROP POLICY IF EXISTS "holidays_admin_all" ON school_holidays;
DROP POLICY IF EXISTS "profiles_select" ON profiles;
DROP POLICY IF EXISTS "profiles_insert" ON profiles;
DROP POLICY IF EXISTS "profiles_update" ON profiles;
DROP POLICY IF EXISTS "profiles_delete" ON profiles;
DROP POLICY IF EXISTS "timetables_read" ON timetables;
DROP POLICY IF EXISTS "timetables_admin_all" ON timetables;
DROP POLICY IF EXISTS "substitutions_read" ON session_substitutions;
DROP POLICY IF EXISTS "substitutions_manage" ON session_substitutions;
DROP POLICY IF EXISTS "attendance_read" ON attendance;
DROP POLICY IF EXISTS "attendance_insert" ON attendance;
DROP POLICY IF EXISTS "attendance_update" ON attendance;
DROP POLICY IF EXISTS "attendance_delete" ON attendance;
DROP POLICY IF EXISTS "summons_read" ON parent_summons;
DROP POLICY IF EXISTS "summons_insert" ON parent_summons;
DROP POLICY IF EXISTS "summons_update" ON parent_summons;
DROP POLICY IF EXISTS "summons_delete" ON parent_summons;
DROP POLICY IF EXISTS "resources_read" ON resources;
DROP POLICY IF EXISTS "resources_insert" ON resources;
DROP POLICY IF EXISTS "resources_delete" ON resources;
DROP POLICY IF EXISTS "notifications_read" ON notifications;
DROP POLICY IF EXISTS "notifications_insert" ON notifications;
DROP POLICY IF EXISTS "notifications_update" ON notifications;
DROP POLICY IF EXISTS "notifications_delete" ON notifications;
DROP POLICY IF EXISTS "exams_read" ON exam_schedules;
DROP POLICY IF EXISTS "exams_manage" ON exam_schedules;

-- 1. جداول البيانات العامة والقوائم المرجعية (Levels, Classes, Subjects, Contact Info)
CREATE POLICY "levels_read" ON levels FOR SELECT USING (true);
CREATE POLICY "levels_admin_all" ON levels FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "classes_read" ON classes FOR SELECT USING (true);
CREATE POLICY "classes_admin_all" ON classes FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "subjects_read" ON subjects FOR SELECT USING (true);
CREATE POLICY "subjects_admin_all" ON subjects FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "contact_read" ON school_contact_info FOR SELECT USING (true);
CREATE POLICY "contact_admin_update" ON school_contact_info FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "holidays_read" ON school_holidays FOR SELECT TO authenticated USING (true);
CREATE POLICY "holidays_admin_all" ON school_holidays FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 2. جدول المستخدمين (Profiles)
-- القراءة: المدير يرى الجميع، الأستاذ يرى التلاميذ والأساتذة، والتلميذ يرى حسابه وأساتذته
CREATE POLICY "profiles_select" ON profiles FOR SELECT TO authenticated
USING (
  public.is_admin()
  OR id = auth.uid()
  OR public.is_teacher()
  OR role = 'teacher'
);

-- الإضافة: المدير أو المستخدم يضيف حسابه الشخصي عند التسجيل
CREATE POLICY "profiles_insert" ON profiles FOR INSERT TO authenticated
WITH CHECK (public.is_admin() OR id = auth.uid());

-- التعديل: المدير يعدل الجميع، المستخدم يعدل حسابه الشخصي فقط (تغيير كلمة المرور وتحديث التوكن)
CREATE POLICY "profiles_update" ON profiles FOR UPDATE TO authenticated
USING (public.is_admin() OR id = auth.uid())
WITH CHECK (public.is_admin() OR id = auth.uid());

-- الحذف: المدير فقط
CREATE POLICY "profiles_delete" ON profiles FOR DELETE TO authenticated
USING (public.is_admin());

-- 3. جداول الحصص واستعمالات الزمن (Timetables)
CREATE POLICY "timetables_read" ON timetables FOR SELECT TO authenticated USING (true);
CREATE POLICY "timetables_admin_all" ON timetables FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 4. جدول التعديلات والتعويضات الحصصية (Session Substitutions)
CREATE POLICY "substitutions_read" ON session_substitutions FOR SELECT TO authenticated USING (true);
CREATE POLICY "substitutions_manage" ON session_substitutions FOR ALL TO authenticated
USING (public.is_admin() OR public.is_teacher())
WITH CHECK (public.is_admin() OR public.is_teacher());

-- 5. جدول الحضور والغياب (Attendance)
-- التلميذ يرى فقط غيابه، الأستاذ والمدير يريان السجلات
CREATE POLICY "attendance_read" ON attendance FOR SELECT TO authenticated
USING (public.is_admin() OR public.is_teacher() OR student_id = auth.uid());

-- الأستاذ والمدير يسجلان الحضور
CREATE POLICY "attendance_insert" ON attendance FOR INSERT TO authenticated
WITH CHECK (public.is_admin() OR public.is_teacher());

-- المدير فقط يعدل (لتبرير الغياب أو إلغائه)
CREATE POLICY "attendance_update" ON attendance FOR UPDATE TO authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

-- المدير فقط يحذف
CREATE POLICY "attendance_delete" ON attendance FOR DELETE TO authenticated
USING (public.is_admin());

-- 6. جدول استدعاءات أولياء الأمور (Parent Summons)
-- التلميذ يرى فقط استدعاءاته، والأساتذة والإدارة يرون الاستدعاءات
CREATE POLICY "summons_read" ON parent_summons FOR SELECT TO authenticated
USING (public.is_admin() OR public.is_teacher() OR student_id = auth.uid());

-- الأستاذ والمدير يرسلان الاستدعاء
CREATE POLICY "summons_insert" ON parent_summons FOR INSERT TO authenticated
WITH CHECK (public.is_admin() OR public.is_teacher());

-- التلميذ يؤكد الإطلاع على استدعائه، والمدير يعدل أي استدعاء
CREATE POLICY "summons_update" ON parent_summons FOR UPDATE TO authenticated
USING (public.is_admin() OR student_id = auth.uid())
WITH CHECK (public.is_admin() OR student_id = auth.uid());

-- المدير فقط يحذف
CREATE POLICY "summons_delete" ON parent_summons FOR DELETE TO authenticated
USING (public.is_admin());

-- 7. جدول الموارد والملفات (Resources)
CREATE POLICY "resources_read" ON resources FOR SELECT TO authenticated USING (true);
CREATE POLICY "resources_insert" ON resources FOR INSERT TO authenticated
WITH CHECK (public.is_admin() OR public.is_teacher());

-- المدير يحذف أي مورد، والأستاذ يحذف فقط ما رفعه بنفسه
CREATE POLICY "resources_delete" ON resources FOR DELETE TO authenticated
USING (public.is_admin() OR teacher_id = auth.uid());

-- 8. جدول الإشعارات والإعلانات (Notifications)
-- التلميذ يرى الإعلانات العامة (recipient_id IS NULL) أو الموجهة له شخصياً
CREATE POLICY "notifications_read" ON notifications FOR SELECT TO authenticated
USING (public.is_admin() OR recipient_id IS NULL OR recipient_id = auth.uid());

CREATE POLICY "notifications_insert" ON notifications FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

CREATE POLICY "notifications_update" ON notifications FOR UPDATE TO authenticated
USING (public.is_admin() OR recipient_id = auth.uid())
WITH CHECK (public.is_admin() OR recipient_id = auth.uid());

CREATE POLICY "notifications_delete" ON notifications FOR DELETE TO authenticated
USING (public.is_admin());

-- 9. جدول مواعيد الامتحانات (Exam Schedules)
CREATE POLICY "exams_read" ON exam_schedules FOR SELECT TO authenticated USING (true);
CREATE POLICY "exams_manage" ON exam_schedules FOR ALL TO authenticated
USING (public.is_admin() OR public.is_teacher())
WITH CHECK (public.is_admin() OR public.is_teacher());

-- 15. تريغر المزامنة التلقائية للمستخدمين
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
    user_count INT;
    assigned_role VARCHAR(20);
    user_name VARCHAR(150);
BEGIN
    SELECT COUNT(*) INTO user_count FROM public.profiles;
    
    IF user_count = 0 THEN
        assigned_role := 'admin';
    ELSE
        assigned_role := COALESCE(NEW.raw_user_meta_data->>'role', 'student');
    END IF;

    user_name := COALESCE(
        NEW.raw_user_meta_data->>'name', 
        NEW.raw_user_meta_data->>'full_name', 
        split_part(NEW.email, '@', 1),
        'مستخدم جديد'
    );

    INSERT INTO public.profiles (id, name, email, role, created_at)
    VALUES (
        NEW.id,
        user_name,
        NEW.email,
        assigned_role,
        COALESCE(NEW.created_at, NOW())
    )
    ON CONFLICT (id) DO UPDATE
    SET 
        email = EXCLUDED.email,
        name = COALESCE(public.profiles.name, EXCLUDED.name);

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, service_role, authenticated;
