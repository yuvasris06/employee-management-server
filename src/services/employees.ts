import {
  user,
  employee_information,
  employee_work_detail,
  employee_salary_information,
  employee_bank_detail,
  employee_document,
  employee_role_mapping,
  master_department,
  master_designation,
  master_user_role,
  workspace_shift,
  employee_allowance,
} from '@models';
import { Op, Transaction } from 'sequelize';

/* ---------- Payload Interfaces ---------- */
interface CreateUserPayload {
  id: string;
  email: string;
  passwordHash: string;
  roleId: number;
  createdBy: string;
}

interface CreateEmployeeInformationPayload {
  id: string;
  userId: string;
  workspaceId: string;
  name: string;
  email: string;
  mobile_number: string;
  address?: string;
  dob?: string;
  createdBy: string;
}

interface CreateEmployeeAllowancePayload {
  id: string;
  employeeId: string;
  allowanceName: string;
  allowanceAmount: number;
  allowanceDescription?: string;
  createdBy: string;
}

interface CreateEmployeeWorkDetailPayload {
  id: string;
  employeeId: string;
  workspaceId: string;
  departmentId: number;
  designationId: number;
  shiftId: string;
  joiningDate: string;
  createdBy: string;
}

interface CreateSalaryDetailPayload {
  id: string;
  employeeId: string;
  baseSalary: number;
  allowances?: number;
  deductions?: number;
  createdBy: string;
}

interface CreateBankDetailPayload {
  id: string;
  employeeId: string;
  bankName: string;
  branchName: string;
  accountNumber: number;
  ifscCode: string;
  createdBy: string;
}

interface CreateDocumentPayload {
  id: string;
  employeeId: string;
  metaData: object;
  documentUrl: string;
  createdBy: string;
}

/* ---------- Filter Options ---------- */
interface FindAllOptions {
  search?: string;
  offset: number;
  limit: number;
  sort?: string;
  filter?: Filter;
}

interface Filter {
  departments?: number[];
  designations?: number[];
  roles?: number[];
}

/* =======================================================
   EMPLOYEES SERVICE
======================================================= */
class Employees {
  /*******  4814fc31-a70f-4f95-96cd-2c0dd7f927b2  *******/
  static async findAll(
    options: FindAllOptions
  ): Promise<{ EmployeeResult: employee_information[]; totalCount: number }> {
    try {
      const { search, offset, limit, sort, filter } = options;

      let whereClause: any = { is_active: true, is_deleted: false };
      let orderClause: any = [['created_at', 'desc']];

      if (sort === 'desc') orderClause = [['name', 'desc']];
      else if (sort === 'asc') orderClause = [['name', 'asc']];

      const searchConditions = buildSearchConditions(search);
      if (searchConditions.length > 0) {
        whereClause = { ...whereClause, [Op.and]: [...searchConditions] };
      }

      if (filter) {
        if (filter.departments)
          whereClause = {
            ...whereClause,
            [Op.and]: [{ department_id: { [Op.in]: filter.departments } }],
          };
        if (filter.designations)
          whereClause = {
            ...whereClause,
            [Op.and]: [{ designation_id: { [Op.in]: filter.designations } }],
          };
        if (filter.roles)
          whereClause = {
            ...whereClause,
            [Op.and]: [{ role_id: { [Op.in]: filter.roles } }],
          };
      }

      const { count, rows: EmployeeResults } = await employee_information.findAndCountAll({
        attributes: [
          'id',
          'name',
          'email',
          'mobile_number',
          'profile_pic',
          'is_active',
          'created_at',
        ],
        include: [
          {
            attributes: ['id', 'joining_date', 'work_email'],
            model: employee_work_detail,
            as: 'employee_work_details',
            include: [
              { model: master_department, as: 'department_master_department', required: false },
              { model: master_designation, as: 'designation_master_designation', required: false },
              {
                attributes: ['id', 'name'],
                model: workspace_shift,
                as: 'shift_workspace_shift',
                required: false,
              },
            ],
          },
          {
            attributes: ['id'],
            model: employee_role_mapping,
            as: 'employee_role_mappings',
            include: [
              { attributes: ['id', 'name'], model: master_user_role, as: 'role', required: false },
            ],
          },
        ],
        order: orderClause,
        where: whereClause,
        limit,
        offset,
      });

      return {
        EmployeeResult: JSON.parse(JSON.stringify(EmployeeResults)) ?? [],
        totalCount: count,
      };
    } catch (error: any) {
      console.error('Employees service error:', error.message, error);
      throw new Error(error.message);
    }
  }

  static async createUser(payload: CreateUserPayload, transaction: Transaction) {
    try {
      return await user.create(
        {
          id: payload.id,
          email_id: payload.email,
          password_hash: payload.passwordHash,
          role: payload.roleId,
          created_by: payload.createdBy,
          updated_by: payload.createdBy,
        },
        { transaction }
      );
    } catch (error: any) {
      console.error('Error creating user:', error.message);
      throw new Error(error.message);
    }
  }

  static async createEmployeeInformation(
    payload: CreateEmployeeInformationPayload,
    transaction: Transaction
  ) {
    try {
      return await employee_information.create(
        {
          id: payload.id,
          user_id: payload.userId,
          workspace_id: payload.workspaceId,
          name: payload.name,
          email: payload.email,
          mobile_number: payload.mobile_number,
          created_by: payload.createdBy,
          updated_by: payload.createdBy,
        },
        { transaction }
      );
    } catch (error: any) {
      console.error('Error creating employee information:', error.message);
      throw new Error(error.message);
    }
  }

  static async createEmployeeWorkDetail(
    payload: CreateEmployeeWorkDetailPayload,
    transaction: Transaction
  ) {
    try {
      return await employee_work_detail.create(
        {
          id: payload.id,
          emp_id: payload.employeeId,
          department: payload.departmentId,
          designation: payload.designationId,
          shift: payload.shiftId,
          joining_date: payload.joiningDate,
          created_by: payload.createdBy,
          updated_by: payload.createdBy,
        },
        { transaction }
      );
    } catch (error: any) {
      console.error('Error creating employee work detail:', error.message);
      throw new Error(error.message);
    }
  }

  static async createSalaryDetail(payload: CreateSalaryDetailPayload, transaction: Transaction) {
    try {
      return await employee_salary_information.create(
        {
          id: payload.id,
          emp_id: payload.employeeId,
          basic_salary: payload.baseSalary,
          created_by: payload.createdBy,
          updated_by: payload.createdBy,
        },
        { transaction }
      );
    } catch (error: any) {
      console.error('Error creating salary detail:', error.message);
      throw new Error(error.message);
    }
  }

  static async createEmployeeAllowance(
    payload: CreateEmployeeAllowancePayload,
    transaction: Transaction
  ) {
    try {
      return await employee_allowance.create(
        {
          id: payload.id,
          emp_id: payload.employeeId,
          allowance_name: payload.allowanceName,
          allowance_amount: payload.allowanceAmount,
          allowance_description: payload.allowanceDescription,
          created_by: payload.createdBy,
          updated_by: payload.createdBy,
        },
        { transaction }
      );
    } catch (error: any) {
      console.error('Error creating employee allowance:', error.message);
      throw new Error(error.message);
    }
  }

  static async createBankDetail(payload: CreateBankDetailPayload, transaction: Transaction) {
    try {
      return await employee_bank_detail.create(
        {
          id: payload.id,
          emp_id: payload.employeeId,
          bank_name: payload.bankName,
          branch_name: payload.branchName,
          account_no: payload.accountNumber,
          ifsc_code: payload.ifscCode,
          is_active: true,
          is_deleted: false,
          created_by: payload.createdBy,
          updated_by: payload.createdBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );
    } catch (error: any) {
      console.log('error:', error);

      console.error('Error creating bank detail:', error.message);
      throw new Error(error.message);
    }
  }

  static async createDocument(payload: CreateDocumentPayload, transaction: Transaction) {
    try {
      return await employee_document.create(
        {
          id: payload.id,
          emp_id: payload.employeeId,
          meta_data: payload.metaData,
          document_url: payload.documentUrl,
          created_by: payload.createdBy,
          updated_by: payload.createdBy,
        },
        { transaction }
      );
    } catch (error: any) {
      console.error('Error creating document:', error.message);
      throw new Error(error.message);
    }
  }
}

/* ---------- Helper ---------- */
function buildSearchConditions(search?: string) {
  if (!search) return [];
  return [
    {
      [Op.or]: [{ name: { [Op.iLike]: `%${search}%` } }, { email: { [Op.iLike]: `%${search}%` } }],
    },
  ];
}

export { Employees };
