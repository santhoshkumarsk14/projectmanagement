-- Auto-generated missing tables from Hibernate

create table allowances (
        allowance_date date not null,
        billing_amount decimal(15,2),
        cost_amount decimal(15,2),
        is_billable BOOLEAN,
        is_deleted BOOLEAN DEFAULT FALSE,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        worker_id CHAR(36) not null,
        notes varchar(500),
        created_by varchar(255),
        updated_by varchar(255),
        allowance_type enum ('FOOD','TRANSPORT','ACCOMMODATION','HAZARD','PPE','OTHER') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table attendance_records (
        actual_hours decimal(5,2),
        attendance_date date not null,
        break_hours decimal(3,1),
        gps_latitude decimal(10,8),
        gps_longitude decimal(11,8),
        is_absent BOOLEAN,
        is_deleted BOOLEAN DEFAULT FALSE,
        is_locked BOOLEAN,
        next_day_crossover BOOLEAN,
        ot_hours decimal(5,2),
        ot_multiplier decimal(5,2),
        reg_multiplier decimal(5,2),
        regular_hours decimal(5,2),
        time_in time(6),
        time_out time(6),
        approved_at datetime(6),
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        approved_by CHAR(36),
        entered_by CHAR(36),
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        worker_id CHAR(36) not null,
        created_by varchar(255),
        rejection_reason varchar(255),
        updated_by varchar(255),
        approval_status enum ('PENDING','APPROVED','REJECTED') not null,
        day_type enum ('WEEKDAY','REST_DAY','PUBLIC_HOLIDAY','REST_DAY_HOLIDAY') not null,
        entry_method enum ('MANUAL','MOBILE_GPS','CLIENT_IMPORT','BIOMETRIC_SYNC') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table bids (
        amount decimal(38,2) not null,
        is_deleted BOOLEAN DEFAULT FALSE,
        submission_date date,
        valid_until date,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        subcontractor_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        created_by varchar(255),
        description varchar(255),
        remarks varchar(255),
        title varchar(255) not null,
        updated_by varchar(255),
        status enum ('SUBMITTED','UNDER_REVIEW','ACCEPTED','REJECTED','WITHDRAWN') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table billing_period_locks (
        is_deleted BOOLEAN DEFAULT FALSE,
        is_locked BOOLEAN,
        period_end date not null,
        period_start date not null,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        locked_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        created_by varchar(255),
        locked_by varchar(255),
        updated_by varchar(255),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table billing_records (
        billing_date date not null,
        billing_period_end date not null,
        billing_period_start date not null,
        grand_total decimal(15,2),
        is_deleted BOOLEAN DEFAULT FALSE,
        subtotal decimal(15,2),
        tax_amount decimal(15,2),
        tax_rate decimal(5,4),
        total_allowance_billing decimal(15,2),
        total_labour_billing decimal(15,2),
        total_ot_hours decimal(10,2),
        total_regular_hours decimal(10,2),
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        generated_by CHAR(36),
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        created_by varchar(255),
        updated_by varchar(255),
        status enum ('DRAFT','SENT','CONFIRMED','INVOICED','DISPUTED') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table billing_detail (
        allowance_amount decimal(15,2),
        billing_rate decimal(15,2),
        is_deleted BOOLEAN DEFAULT FALSE,
        ot_hours decimal(10,2),
        ot_multiplier decimal(5,2),
        regular_hours decimal(10,2),
        total_amount decimal(15,2),
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        billing_id CHAR(36) not null,
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        worker_id CHAR(36) not null,
        created_by varchar(255),
        updated_by varchar(255),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table budget_modification_requests (
        amount decimal(15,2) not null,
        is_deleted BOOLEAN DEFAULT FALSE,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        approver_id CHAR(36),
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        requester_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        urgency varchar(20),
        category varchar(50) not null,
        requester_name varchar(200),
        approver_notes varchar(1000),
        reason varchar(1000) not null,
        created_by varchar(255),
        updated_by varchar(255),
        status enum ('PENDING','APPROVED','REJECTED') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table budgets (
        actual_amount decimal(15,2),
        budget_date date,
        is_deleted BOOLEAN DEFAULT FALSE,
        planned_amount decimal(15,2) not null,
        variance decimal(15,2),
        variance_percentage decimal(5,2),
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        category varchar(200) not null,
        notes varchar(500),
        created_by varchar(255),
        updated_by varchar(255),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table clients (
        is_deleted BOOLEAN DEFAULT FALSE,
        payment_terms_days integer,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        account_manager_id CHAR(36),
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        contact_phone varchar(50),
        company_reg_no varchar(100),
        billing_address TEXT,
        client_name varchar(255) not null,
        contact_email varchar(255),
        contact_person varchar(255),
        created_by varchar(255),
        updated_by varchar(255),
        status enum ('ACTIVE','INACTIVE','PROSPECT') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table contract_rates (
        is_deleted BOOLEAN DEFAULT FALSE,
        ot_multiplier decimal(5,2),
        rate decimal(15,2) not null,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        category_id CHAR(36) not null,
        contract_id CHAR(36) not null,
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        created_by varchar(255),
        updated_by varchar(255),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table contracts (
        basic_rate decimal(15,2),
        end_date date,
        is_deleted BOOLEAN DEFAULT FALSE,
        public_holiday_multiplier decimal(5,2),
        public_holiday_ot_multiplier decimal(5,2),
        rest_day_holiday_multiplier decimal(5,2),
        rest_day_multiplier decimal(5,2),
        start_date date not null,
        weekday_ot_multiplier decimal(5,2),
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        client_id CHAR(36) not null,
        id CHAR(36) not null,
        parent_contract_id CHAR(36),
        tenant_id CHAR(36) not null,
        document_path varchar(500),
        contract_name varchar(255) not null,
        created_by varchar(255),
        updated_by varchar(255),
        status enum ('DRAFT','ACTIVE','EXPIRED','TERMINATED') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table credit_notes (
        amount decimal(15,2),
        is_deleted BOOLEAN DEFAULT FALSE,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        issued_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        invoice_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        reason varchar(500),
        created_by varchar(255),
        issued_by varchar(255),
        updated_by varchar(255),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table employee_projects (
        allocation_percentage decimal(38,2),
        end_date date,
        start_date date,
        created_at datetime(6) not null,
        updated_at datetime(6),
        employee_id CHAR(36) not null,
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        role_in_project varchar(100),
        notes TEXT,
        status enum ('ACTIVE','COMPLETED','ON_HOLD','CANCELLED'),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table expenses (
        amount decimal(15,2) not null,
        approved BOOLEAN not null,
        approved_date date,
        expense_date date not null,
        is_deleted BOOLEAN DEFAULT FALSE,
        is_paid BOOLEAN not null,
        paid_date date,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        approved_by CHAR(36),
        budget_id CHAR(36),
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        category varchar(100) not null,
        invoice_number varchar(100),
        description varchar(200) not null,
        vendor varchar(200),
        notes varchar(500),
        receipt_url varchar(500),
        created_by varchar(255),
        updated_by varchar(255),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table invoice_payments (
        amount decimal(15,2) not null,
        is_deleted BOOLEAN DEFAULT FALSE,
        payment_date date not null,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        invoice_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        payment_method varchar(50),
        reference_no varchar(100),
        notes varchar(500),
        created_by varchar(255),
        updated_by varchar(255),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table invoices (
        amount_paid decimal(15,2),
        due_date date not null,
        invoice_date date not null,
        is_deleted BOOLEAN DEFAULT FALSE,
        total_amount decimal(15,2),
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        billing_id CHAR(36),
        client_id CHAR(36) not null,
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        created_by varchar(255),
        invoice_no varchar(255) not null,
        notes TEXT,
        updated_by varchar(255),
        status enum ('DRAFT','SUBMITTED','APPROVED','SENT','PAID','OVERDUE','CANCELLED') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table overtime_requests (
        approved_date date,
        hours DOUBLE not null,
        is_deleted BOOLEAN DEFAULT FALSE,
        request_date date not null,
        urgent BOOLEAN not null,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        approved_by CHAR(36),
        employee_id CHAR(36) not null,
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        reason varchar(500),
        created_by varchar(255),
        updated_by varchar(255),
        status enum ('PENDING','APPROVED','REJECTED') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table payrolls (
        allowances decimal(10,2),
        base_salary decimal(10,2) not null,
        deductions decimal(10,2),
        employer_cpf decimal(10,2),
        is_deleted BOOLEAN DEFAULT FALSE,
        levy decimal(10,2),
        net_pay decimal(10,2) not null,
        ot_hours DOUBLE,
        ot_pay decimal(10,2),
        ot_rate decimal(10,2),
        period date not null,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        employee_id CHAR(36) not null,
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        created_by varchar(255),
        updated_by varchar(255),
        status enum ('PENDING','PROCESSED','PAID') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table performance_reviews (
        communication_rating integer,
        leadership_rating integer,
        overall_rating integer,
        punctuality_rating integer,
        review_date date not null,
        review_period_end date not null,
        review_period_start date not null,
        teamwork_rating integer,
        technical_skills_rating integer,
        created_at datetime(6) not null,
        updated_at datetime(6),
        employee_id CHAR(36) not null,
        id CHAR(36) not null,
        reviewer_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        achievements TEXT,
        areas_for_improvement TEXT,
        employee_comments TEXT,
        goals TEXT,
        reviewer_comments TEXT,
        strengths TEXT,
        review_type enum ('QUARTERLY','SEMI_ANNUAL','ANNUAL','PROBATION','PROJECT_END','AD_HOC'),
        status enum ('DRAFT','SUBMITTED','ACKNOWLEDGED','COMPLETED'),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table project_employees (
        employee_id CHAR(36) not null,
        project_id CHAR(36) not null,
        primary key (employee_id, project_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table project_financial_snapshots (
        is_deleted BOOLEAN DEFAULT FALSE,
        net_profit decimal(15,2),
        profit_margin decimal(5,2),
        snapshot_month date not null,
        total_cost decimal(15,2),
        total_revenue decimal(15,2),
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        created_by varchar(255),
        snapshot_data TEXT,
        updated_by varchar(255),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table public_holidays (
        holiday_date date not null,
        is_deleted BOOLEAN DEFAULT FALSE,
        is_recurring BOOLEAN,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        created_by varchar(255),
        holiday_name varchar(255) not null,
        state_code varchar(255),
        updated_by varchar(255),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table settings (
        is_deleted BOOLEAN DEFAULT FALSE,
        is_encrypted BOOLEAN,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        category varchar(255),
        created_by varchar(255),
        description varchar(255),
        setting_key varchar(255) not null,
        setting_value TEXT,
        updated_by varchar(255),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table site_logs (
        is_deleted BOOLEAN DEFAULT FALSE,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        log_time datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        action varchar(255) not null,
        created_by varchar(255),
        reported_by varchar(255) not null,
        updated_by varchar(255),
        type enum ('INFO','WARNING','SUCCESS','ERROR','SAFETY','PROGRESS','ISSUE','EQUIPMENT','WEATHER'),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table site_tasks (
        due_date date,
        is_deleted BOOLEAN DEFAULT FALSE,
        progress_percentage integer,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        assigned_team varchar(255),
        created_by varchar(255),
        description varchar(255),
        title varchar(255) not null,
        updated_by varchar(255),
        status enum ('PENDING','IN_PROGRESS','COMPLETED','BLOCKED'),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table subcontractors (
        biz_safe_level3 BOOLEAN not null,
        cidb_registered BOOLEAN not null,
        is_deleted BOOLEAN DEFAULT FALSE,
        rating DOUBLE,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        address varchar(255),
        contact_person varchar(255),
        created_by varchar(255),
        email varchar(255),
        name varchar(255) not null,
        phone varchar(255),
        registration_number varchar(255) not null,
        trade varchar(255) not null,
        updated_by varchar(255),
        status enum ('ACTIVE','INACTIVE','BLACKLISTED','PENDING_APPROVAL') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table worker_categories (
        is_deleted BOOLEAN DEFAULT FALSE,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        created_by varchar(255),
        description TEXT,
        name varchar(255) not null,
        updated_by varchar(255),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table worker_deployments (
        billing_rate_override decimal(10,2),
        cost_rate_override decimal(10,2),
        end_date date,
        is_deleted BOOLEAN DEFAULT FALSE,
        start_date date not null,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        project_id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        worker_id CHAR(36) not null,
        role_on_project varchar(100),
        created_by varchar(255),
        updated_by varchar(255),
        status enum ('ACTIVE','COMPLETED','TERMINATED') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table worker_documents (
        expiry_date date,
        is_deleted BOOLEAN DEFAULT FALSE,
        issue_date date,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        worker_id CHAR(36) not null,
        doc_no varchar(100),
        file_path varchar(512),
        created_by varchar(255),
        updated_by varchar(255),
        doc_type enum ('IC','PASSPORT','WORK_PERMIT','VISA','CERTIFICATION','MEDICAL','OTHER') not null,
        status enum ('VALID','EXPIRED','PENDING_RENEWAL') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table worker_leaves (
        end_date date not null,
        is_deleted BOOLEAN DEFAULT FALSE,
        is_paid BOOLEAN,
        start_date date not null,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        worker_id CHAR(36) not null,
        reason varchar(500),
        approved_by varchar(255),
        created_by varchar(255),
        updated_by varchar(255),
        leave_type enum ('ANNUAL_LEAVE','MEDICAL_LEAVE','UNPAID_LEAVE','HOSPITALIZATION','COMPASSIONATE') not null,
        status enum ('PENDING','APPROVED','REJECTED','CANCELLED') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table worker_payroll_details (
        is_deleted BOOLEAN DEFAULT FALSE,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        worker_id CHAR(36) not null,
        eis_no varchar(50),
        epf_no varchar(50),
        payment_method varchar(50),
        socso_no varchar(50),
        tax_file_no varchar(50),
        bank_account_no varchar(100),
        bank_name varchar(100),
        created_by varchar(255),
        updated_by varchar(255),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table worker_rate_history (
        effective_date date not null,
        is_deleted BOOLEAN DEFAULT FALSE,
        pay_rate decimal(10,2) not null,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        changed_by_user_id CHAR(36),
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        worker_id CHAR(36) not null,
        created_by varchar(255),
        reason_for_change varchar(255),
        updated_by varchar(255),
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

create table workers (
        basic_pay_rate decimal(10,2),
        date_of_birth date,
        is_deleted BOOLEAN DEFAULT FALSE,
        join_date date,
        created_at datetime(6) not null,
        deleted_at datetime(6),
        updated_at datetime(6),
        category_id CHAR(36),
        id CHAR(36) not null,
        tenant_id CHAR(36) not null,
        gender varchar(20),
        emergency_contact_phone varchar(50),
        phone varchar(50),
        bank_account_no varchar(100),
        bank_name varchar(100),
        ic_passport_no varchar(100) not null,
        nationality varchar(100),
        address TEXT,
        created_by varchar(255),
        email varchar(255),
        emergency_contact_name varchar(255),
        full_name varchar(255) not null,
        updated_by varchar(255),
        employment_type enum ('FULL_TIME','CONTRACT','FOREIGN'),
        skill_level enum ('SKILLED','SEMI_SKILLED','UNSKILLED'),
        status enum ('ACTIVE','INACTIVE','TERMINATED','ON_LEAVE') not null,
        primary key (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

alter table billing_period_locks 
       add constraint UKh3l9ifh2f22ruho6i1b1vn7yv unique (project_id, period_start, period_end);

alter table contract_rates 
       add constraint UKoy21hro67pjlg46jd2fqwa8uf unique (contract_id, category_id);

alter table contracts 
       add constraint UK_kew9hvcrxw9ljrsv0yi7w1np1 unique (parent_contract_id);

alter table invoices 
       add constraint UK_jb9bgf3yk20bbbh56xe3oejx2 unique (billing_id);

alter table invoices 
       add constraint UK_465kfg5i8gam6kc8fnb96fqce unique (invoice_no);

alter table settings 
       add constraint UK_swd05dvj4ukvw5q135bpbbfae unique (setting_key);

alter table subcontractors 
       add constraint UK_h5r0vctxvg0mhtwcp8pc6xpa1 unique (registration_number);

alter table worker_payroll_details 
       add constraint UKn34jw9cy79vdfyw0w4y9v1ojg unique (worker_id);

alter table allowances 
       add constraint FKmkhgeds5gcjcl1byvpqqxswy7 
       foreign key (project_id) 
       references projects (id);

alter table allowances 
       add constraint FKpnnoc17vxor6xt9maxjwxa7en 
       foreign key (worker_id) 
       references workers (id);

alter table attendance_records 
       add constraint FKgpeph95hfd8jta72wlbg2fm02 
       foreign key (project_id) 
       references projects (id);

alter table attendance_records 
       add constraint FKoufrsanrg2e610hgg4p0943gi 
       foreign key (worker_id) 
       references workers (id);

alter table bids 
       add constraint FK2q0to490573ehdixhgoebxpfv 
       foreign key (project_id) 
       references projects (id);

alter table bids 
       add constraint FKt48j4a5fyt6mj4e0q87kjp1d0 
       foreign key (subcontractor_id) 
       references subcontractors (id);

alter table billing_period_locks 
       add constraint FKyjf04xads78g7gy8e6r65dyw 
       foreign key (project_id) 
       references projects (id);

alter table billing_records 
       add constraint FKq6f4kd37ra8pu5ql3udqwoc5h 
       foreign key (project_id) 
       references projects (id);

alter table billing_detail 
       add constraint FK21jvhdsq6t1ghu7bnju1uf8tj 
       foreign key (billing_id) 
       references billing_records (id);

alter table billing_detail 
       add constraint FKl0r7jfcm9eitdqg943pw6blvx 
       foreign key (worker_id) 
       references workers (id);

alter table clients 
       add constraint FKimm4p5vlpfup7jgb3gold0oyl 
       foreign key (account_manager_id) 
       references employees (id);

alter table contract_rates 
       add constraint FKeij8wrvyndqlee8pstewj0whr 
       foreign key (contract_id) 
       references contracts (id);

alter table contract_rates 
       add constraint FKf3lfsnq6o117w7cswtybyqtec 
       foreign key (category_id) 
       references worker_categories (id);

alter table contracts 
       add constraint FKrqssit79jdlx2ch8ubajt6w4y 
       foreign key (client_id) 
       references clients (id);

alter table contracts 
       add constraint FKjq7kew589lkovx7h016rmxxg7 
       foreign key (parent_contract_id) 
       references contracts (id);

alter table credit_notes 
       add constraint FK17v6ewtnp6crd16dih7jdopev 
       foreign key (invoice_id) 
       references invoices (id);

alter table employee_projects 
       add constraint FK5qvhtbabqqm0eko03y1edw0ov 
       foreign key (employee_id) 
       references employees (id);

alter table employee_projects 
       add constraint FKnxw95o16xcyxe3qaiy1tyarnc 
       foreign key (project_id) 
       references projects (id);

alter table invoice_payments 
       add constraint FKaa9if3io1iupfuqgsm0fbuch9 
       foreign key (invoice_id) 
       references invoices (id);

alter table invoices 
       add constraint FKbt9vyyeri191w70ibrxt2h6mi 
       foreign key (billing_id) 
       references billing_records (id);

alter table invoices 
       add constraint FK9ioqm804urbgy986pdtwqtl0x 
       foreign key (client_id) 
       references clients (id);

alter table overtime_requests 
       add constraint FKg5wygdf15wnj0dhc2mgquajh5 
       foreign key (employee_id) 
       references employees (id);

alter table overtime_requests 
       add constraint FK5utyn41m70c5lc28mcjq9xl6d 
       foreign key (project_id) 
       references projects (id);

alter table payrolls 
       add constraint FKiyfp8uysuhgfkod3xcdhjm7qf 
       foreign key (employee_id) 
       references employees (id);

alter table performance_reviews 
       add constraint FK75f19q3rvitsw5bl5o3k0lirt 
       foreign key (employee_id) 
       references employees (id);

alter table performance_reviews 
       add constraint FKner0gll1mre8xu0jcec7gqmk 
       foreign key (reviewer_id) 
       references users (id);

alter table project_employees 
       add constraint FKm4eko765j3efjfhbps6j8pxnv 
       foreign key (employee_id) 
       references employees (id);

alter table project_employees 
       add constraint FKt9kxewjtx1iqoxwasi3ma5e0t 
       foreign key (project_id) 
       references projects (id);

alter table project_financial_snapshots 
       add constraint FKoq0x5c22t0cugorbvdgcjgnjc 
       foreign key (project_id) 
       references projects (id);

alter table site_logs 
       add constraint FKauvwglql8gbe5rphyy2jxjpxs 
       foreign key (project_id) 
       references projects (id);

alter table site_tasks 
       add constraint FK7yb92bu3vk4lpa0r807u59jeq 
       foreign key (project_id) 
       references projects (id);

alter table worker_deployments 
       add constraint FK3ubqt4k6t7s75r1lnvvnxrw5s 
       foreign key (project_id) 
       references projects (id);

alter table worker_deployments 
       add constraint FK9nrkkw33m91nv23trqp42fdyc 
       foreign key (worker_id) 
       references workers (id);

alter table worker_documents 
       add constraint FKe4whxw3fuebt754i78h54g4id 
       foreign key (worker_id) 
       references workers (id);

alter table worker_leaves 
       add constraint FK6qcrlgv3scbkwqu0dkd9l7po6 
       foreign key (worker_id) 
       references workers (id);

alter table worker_payroll_details 
       add constraint FK9ksfjfmgxedrcg63rl0nit0bq 
       foreign key (worker_id) 
       references workers (id);

alter table worker_rate_history 
       add constraint FK41ujps6qcibd1tp3ff7smo3a3 
       foreign key (worker_id) 
       references workers (id);

alter table workers 
       add constraint FK6j4vj1dks4jb4at3cmkhv0mwx 
       foreign key (category_id) 
       references worker_categories (id);
