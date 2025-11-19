export interface Department {
  id?: number;
  name?: string;
  [key: string]: any;
}

export interface Designation {
  id?: number;
  name?: string;
  [key: string]: any;
}

export interface EmployeeWorkDetail {
  department_master_department?: Department;
  designation_master_designation?: Designation;
  joining_date?: string;
  work_email?: string;
  [key: string]: any;
}

export interface EmployeeRoleMapping {
  role_id?: number;
  [key: string]: any;
}

interface Employee {
  id: string;
  name?: string;
  email: string;
  employee_code?: string;
  mobile_number?: string | null;
  profile_pic?: string | null;
  is_active: boolean;
  created_at?: string | Date | null;
  employee_work_details: EmployeeWorkDetail[];
  employee_role_mappings: EmployeeRoleMapping[];
}

interface EmployeeListItem extends Employee {
  department: Department;
  designation: Designation;
  joiningDate?: string;
  workEmail?: string;
  workLocation?: string;
  employeeCode?: string;
}

export { Employee, EmployeeListItem };
