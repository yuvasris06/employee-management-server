import {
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
  employee_address,
  master_gender,
  employee_reporting,
  org_unit_employee,
  org_unit_head,
} from '@models';
import { Op, Transaction } from 'sequelize';

/* ---------- Payload Interfaces ---------- */
interface CreateEmployeeInformationPayload {
  id: string;
  userId: string;
  mobile_number?: string;
  profile_pic?: string;
  emergency_number?: string;
  employee_code?: string;
  workspaceId: string;
  name: string;
  dob?: string;
  email?: string;
  nationality?: string;
  blood_group?: string;
  marital_status?: string;
  gender?: number;
  religion?: string;
  createdBy: string;
  updatedBy: string;
}

interface CreateEmployeeAllowancePayload {
  id: string;
  employeeId: string;
  allowanceName: string;
  allowanceAmount: number;
  allowanceDescription?: string;
  createdBy: string;
  updatedBy: string;
}

interface CreateEmployeeWorkDetailPayload {
  id: string;
  employeeId: string;
  departmentId: number;
  designationId: number;
  shiftId: string;
  joiningDate: string;
  workType?: string;
  workLocation?: string;
  roleId?: string;
  createdBy: string;
  updatedBy: string;
}

interface CreateEmployeeRoleMappingPayload {
  id: string;
  employeeId: string;
  roleId: number;
  createdBy: string;
  updatedBy: string;
}

interface createEmployeeaddressPayload {
  id: string;
  employeeId: string;
  permanentAddress: string;
  currentAddress: string;
  pinCode: number;
  createdBy: string;
  updatedBy: string;
}

interface CreateSalaryDetailPayload {
  id: string;
  employeeId: string;
  paymentCycle?: string;
  probationPeriod?: string;
  hra?: number;
  baseSalary: number;
  createdBy: string;
  updatedBy: string;
}

interface CreateBankDetailPayload {
  id: string;
  employeeId: string;
  bankName: string;
  branchName: string;
  accountNumber: string;
  ifscCode: string;
  createdBy: string;
  updatedBy: string;
}

interface CreateDocumentPayload {
  id: string;
  employeeId: string;
  metaData: object;
  documentUrl: string;
  createdBy: string;
  updatedBy: string;
}

/* ---------- Filter Options ---------- */
interface FindAllOptions {
  search?: string;
  offset: number;
  limit: number;
  sort?: string;
  filter?: Filter;
  workspaceId: string;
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
  static async findByEmployeeCode(employeeCode: string) {
    return employee_information.findOne({
      where: {
        employee_code: employeeCode,
        is_deleted: false,
      },
    });
  }

  static async findByMobile(mobileNumber: string) {
    return employee_information.findOne({
      where: {
        mobile_number: mobileNumber,
        is_deleted: false,
      },
    });
  }

  static async findByEmail(email: string) {
    return employee_information.findOne({
      where: {
        email,
        is_deleted: false,
      },
    });
  }

  static async findByAccountNumber(accountNumber: string) {
    return employee_bank_detail.findOne({
      where: {
        account_no: accountNumber,
      },
    });
  }
  static async deleteAllowances(employeeId: string, transaction: Transaction) {
    try {
      await employee_allowance.destroy({
        where: { emp_id: employeeId },
        transaction,
      });
    } catch (error: any) {
      console.error('Error deleting employee allowances:', error.message);
      throw new Error(error.message);
    }
  }
  static async deleteDocuments(employeeId: string, transaction: Transaction) {
    try {
      await employee_document.destroy({
        where: { emp_id: employeeId },
        transaction,
      });
    } catch (error: any) {
      console.error('Error deleting employee documents:', error.message);
      throw new Error(error.message);
    }
  }
  /*******  4814fc31-a70f-4f95-96cd-2c0dd7f927b2  *******/
  static async findAll(
    options: FindAllOptions
  ): Promise<{ EmployeeResult: employee_information[]; totalCount: number }> {
    try {
      const { search, offset, limit, sort, filter, workspaceId } = options;

      // Base where clause with workspace scope
      const whereClause: any = {
        is_active: true,
        is_deleted: false,
        workspace_id: workspaceId,
      };

      // Sorting logic
      const orderClause: any =
        sort === 'desc'
          ? [['name', 'desc']]
          : sort === 'asc'
            ? [['name', 'asc']]
            : [['created_at', 'desc']];

      // Search conditions
      const searchConditions = buildSearchConditions(search);
      const andConditions: any[] = [];
      if (searchConditions.length > 0) {
        andConditions.push(...searchConditions);
      }

      // Include conditions for associations
      const includeConditions: any[] = [];

      // Department & Designation filters
      if (filter?.departments || filter?.designations) {
        includeConditions.push({
          model: employee_work_detail,
          as: 'employee_work_details',
          where: {
            ...(filter.departments && { department: { [Op.in]: filter.departments } }),
            ...(filter.designations && { designation: { [Op.in]: filter.designations } }),
          },
          required: true,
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
        });
      } else {
        includeConditions.push({
          model: employee_work_detail,
          as: 'employee_work_details',
          required: false,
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
        });
      }

      // Role filters
      if (filter?.roles) {
        includeConditions.push({
          model: employee_role_mapping,
          as: 'employee_role_mappings',
          where: {
            role_id: { [Op.in]: filter.roles },
          },
          required: true,
          include: [
            { attributes: ['id', 'name'], model: master_user_role, as: 'role', required: false },
          ],
        });
      } else {
        includeConditions.push({
          model: employee_role_mapping,
          as: 'employee_role_mappings',
          required: false,
          include: [
            { attributes: ['id', 'name'], model: master_user_role, as: 'role', required: false },
          ],
        });
      }

      // Final query
      const { count, rows: EmployeeResults } = await employee_information.findAndCountAll({
        attributes: [
          'id',
          'user_id', // Added for asset assignment dropdowns (assignedTo, maintainedBy, assignedBy)
          'name',
          'email',
          'mobile_number',
          'employee_code',
          'profile_pic',
          'is_active',
          'created_at',
        ],
        include: includeConditions,
        order: orderClause,
        where: {
          ...whereClause,
          ...(andConditions.length > 0 && { [Op.and]: andConditions }),
        },
        limit,
        offset,
      });

      return {
        EmployeeResult: EmployeeResults.map(emp => emp.toJSON()),
        totalCount: count,
      };
    } catch (error: any) {
      console.error(null, 'Employees service error', error);
      throw new Error(error.message);
    }
  }

  static async createEmployeeInformation(
    payload: CreateEmployeeInformationPayload,
    transaction: Transaction
  ) {
    try {
      const employeeInformation = await employee_information.create(
        {
          id: payload.id,
          user_id: payload.userId,
          workspace_id: payload.workspaceId,
          name: payload.name,
          mobile_number: payload.mobile_number,
          profile_pic: payload.profile_pic,
          employee_code: payload.employee_code,
          marital_status: payload.marital_status,
          nationality: payload.nationality,
          gender: payload.gender,
          emergency_number: payload.emergency_number,
          blood_group: payload.blood_group,
          religion: payload.religion,
          email: payload.email,
          date_of_birth: payload.dob,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return employeeInformation.toJSON();
    } catch (error: any) {
      console.error('Error creating employee information:', error.message, error);
      throw new Error(error.message);
    }
  }

  static async createEmployeeWorkDetail(
    payload: CreateEmployeeWorkDetailPayload,
    transaction: Transaction
  ) {
    try {
      const employeeWorkDetail = await employee_work_detail.create(
        {
          id: payload.id,
          emp_id: payload.employeeId,
          department: payload.departmentId,
          designation: payload.designationId,
          shift: payload.shiftId,
          joining_date: payload.joiningDate,
          work_type: payload.workType,
          work_location: payload.workLocation,
          created_at: new Date(),
          updated_at: new Date(),
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
        },
        { transaction }
      );

      return employeeWorkDetail.toJSON();
    } catch (error: any) {
      console.error('Error creating employee work detail:', error.message, error);
      throw new Error(error.message);
    }
  }

  static async createEmployeeRoleMapping(
    payload: CreateEmployeeRoleMappingPayload,
    transaction: Transaction
  ) {
    try {
      const employeeRoleMapping = await employee_role_mapping.create(
        {
          id: payload.id,
          emp_id: payload.employeeId,
          role_id: payload.roleId,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return employeeRoleMapping.toJSON();
    } catch (error: any) {
      console.error('Error creating employee role mapping:', error.message, error);
      throw new Error(error.message);
    }
  }

  static async createEmployeeAddress(
    payload: createEmployeeaddressPayload,
    transaction: Transaction
  ) {
    try {
      const employeeAddress = await employee_address.create(
        {
          id: payload.id,
          emp_id: payload.employeeId,
          permanent_address: payload.permanentAddress,
          current_address: payload.currentAddress,
          pincode: payload.pinCode,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return employeeAddress.toJSON();
    } catch (error: any) {
      console.error('Error creating employee address:', error.message, error);
      throw new Error(error.message);
    }
  }

  static async createSalaryDetail(payload: CreateSalaryDetailPayload, transaction: Transaction) {
    try {
      const salaryDetail = await employee_salary_information.create(
        {
          id: payload.id,
          emp_id: payload.employeeId,
          basic_salary: payload.baseSalary,
          payment_cycle: payload.paymentCycle,
          probation_period: payload.probationPeriod,
          hra: payload.hra,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return salaryDetail.toJSON();
    } catch (error: any) {
      console.error('Error creating salary detail:', error.message, error);
      throw new Error(error.message);
    }
  }

  static async createEmployeeAllowance(
    payload: CreateEmployeeAllowancePayload,
    transaction: Transaction
  ) {
    try {
      const employeeAllowance = await employee_allowance.create(
        {
          id: payload.id,
          emp_id: payload.employeeId,
          allowance_name: payload.allowanceName,
          allowance_amount: payload.allowanceAmount,
          allowance_description: payload.allowanceDescription,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );
      return employeeAllowance.toJSON();
    } catch (error: any) {
      console.error('Error creating employee allowance:', error.message, error);
      throw new Error(error.message);
    }
  }

  static async createBankDetail(payload: CreateBankDetailPayload, transaction: Transaction) {
    try {
      const bankDetail = await employee_bank_detail.create(
        {
          id: payload.id,
          emp_id: payload.employeeId,
          bank_name: payload.bankName,
          branch_name: payload.branchName,
          account_no: payload.accountNumber,
          ifsc_code: payload.ifscCode,
          created_at: new Date(),
          updated_at: new Date(),
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
        },
        { transaction }
      );
      return bankDetail.toJSON();
    } catch (error: any) {
      console.error('Error creating bank detail:', error.message, error);
      throw new Error(error.message);
    }
  }

  static async createDocument(payload: CreateDocumentPayload, transaction: Transaction) {
    try {
      const document = await employee_document.create(
        {
          id: payload.id,
          emp_id: payload.employeeId,
          meta_data: payload.metaData,
          document_url: payload.documentUrl,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );
      return document.toJSON();
    } catch (error: any) {
      console.error('Error creating document:', error.message, error);
      throw new Error(error.message);
    }
  }

  /**
   * Find an employee by its ID.
   * @param {string} employeeId - The employee ID.
   * @returns {Promise<any>} - The employee object if found, null otherwise.
   * @throws {Error} - If an error occurs while fetching the employee.
   */
  static async findById(employeeId: string, workspaceId?: string): Promise<any> {
    try {
      // Build dynamic where clause
      const where: any = { id: employeeId };
      if (workspaceId) {
        where.workspace_id = workspaceId;
      }

      const employee = await employee_information.findOne({
        where,
        attributes: [
          'id',
          'workspace_id',
          'name',
          'email',
          'mobile_number',
          'date_of_birth',
          'profile_pic',
          'employee_code',
          'emergency_number',
          'nationality',
          'blood_group',
          'marital_status',
          'religion',
          'created_at',
        ],
        include: [
          {
            model: master_gender,
            as: 'gender_master_gender',
            attributes: ['id', 'name'],
          },
          {
            model: employee_work_detail,
            as: 'employee_work_details',
            include: [
              {
                model: master_department,
                as: 'department_master_department',
                attributes: ['id', 'name'],
              },
              {
                model: master_designation,
                as: 'designation_master_designation',
                attributes: ['id', 'name'],
              },
              { model: workspace_shift, as: 'shift_workspace_shift', attributes: ['id', 'name'] },
            ],
            attributes: ['id', 'joining_date', 'work_type', 'work_location', 'is_active'],
          },
          {
            model: employee_salary_information,
            as: 'employee_salary_informations',
            attributes: ['id', 'basic_salary', 'payment_cycle', 'probation_period', 'hra'],
          },
          {
            model: employee_allowance,
            as: 'employee_allowances',
            attributes: ['id', 'allowance_name', 'allowance_amount', 'allowance_description'],
          },
          {
            model: employee_bank_detail,
            as: 'employee_bank_details',
            attributes: ['id', 'bank_name', 'branch_name', 'account_no', 'ifsc_code'],
          },
          {
            model: employee_document,
            as: 'employee_documents',
            attributes: ['id', 'meta_data', 'document_url'],
          },
          {
            model: employee_address,
            as: 'employee_addresses',
            attributes: ['id', 'permanent_address', 'current_address', 'pincode'],
          },
          {
            model: employee_role_mapping,
            as: 'employee_role_mappings',
            include: [{ model: master_user_role, as: 'role', attributes: ['id', 'name'] }],
          },
        ],
      });

      return employee ? employee.toJSON() : null;
    } catch (error: any) {
      console.error('Error fetching employee by ID:', error.message);
      throw new Error(error.message);
    }
  }

  /* =======================================================
   UPDATE EMPLOYEE FUNCTIONS
======================================================= */
  static async updateEmployeeInformation(
    employeeId: string,
    data: Partial<CreateEmployeeInformationPayload>,
    transaction: Transaction
  ) {
    try {
      const result = await employee_information.update(
        {
          name: data.name,
          mobile_number: data.mobile_number,
          employee_code: data.employee_code,
          profile_pic: data.profile_pic,
          marital_status: data.marital_status,
          nationality: data.nationality,
          gender: data.gender,
          emergency_number: data.emergency_number,
          blood_group: data.blood_group,
          religion: data.religion,
          email: data.email,
          date_of_birth: data.dob,
          updated_by: data.updatedBy,
          updated_at: new Date(),
        },
        { where: { id: employeeId }, transaction }
      );

      return result;
    } catch (error: any) {
      console.error('Error updating employee info:', error.message);
      throw new Error(error.message);
    }
  }

  static async updateEmployeeWorkDetail(
    employeeId: string,
    data: Partial<CreateEmployeeWorkDetailPayload>,
    transaction: Transaction
  ) {
    try {
      const result = await employee_work_detail.update(
        {
          department: data.departmentId,
          designation: data.designationId,
          shift: data.shiftId,
          joining_date: data.joiningDate,
          work_type: data.workType,
          work_location: data.workLocation,
          updated_by: data.updatedBy,
          updated_at: new Date(),
        },
        { where: { emp_id: employeeId }, transaction }
      );
      return result;
    } catch (error: any) {
      console.error('Error updating employee work detail:', error.message);
      throw new Error(error.message);
    }
  }

  static async updateEmployeeAddress(
    employeeId: string,
    data: Partial<createEmployeeaddressPayload>,
    transaction: Transaction
  ) {
    try {
      const result = await employee_address.update(
        {
          permanent_address: data.permanentAddress,
          current_address: data.currentAddress,
          pincode: data.pinCode,
          updated_by: data.updatedBy,
          updated_at: new Date(),
        },
        { where: { emp_id: employeeId }, transaction }
      );
      return result;
    } catch (error: any) {
      console.error('Error updating employee address:', error.message);
      throw new Error(error.message);
    }
  }

  static async updateSalaryDetail(
    employeeId: string,
    data: Partial<CreateSalaryDetailPayload>,
    transaction: Transaction
  ) {
    try {
      const result = await employee_salary_information.update(
        {
          basic_salary: data.baseSalary,
          payment_cycle: data.paymentCycle,
          probation_period: data.probationPeriod,
          hra: data.hra,
          updated_by: data.updatedBy,
          updated_at: new Date(),
        },
        { where: { emp_id: employeeId }, transaction }
      );
      return result;
    } catch (error: any) {
      console.error('Error updating salary detail:', error.message);
      throw new Error(error.message);
    }
  }

  static async updateBankDetail(
    employeeId: string,
    data: Partial<CreateBankDetailPayload>,
    transaction: Transaction
  ) {
    try {
      const result = await employee_bank_detail.update(
        {
          bank_name: data.bankName,
          branch_name: data.branchName,
          account_no: data.accountNumber,
          ifsc_code: data.ifscCode,
          updated_by: data.updatedBy,
          updated_at: new Date(),
        },
        { where: { emp_id: employeeId }, transaction }
      );
      return result;
    } catch (error: any) {
      console.error('Error updating bank detail:', error.message);
      throw new Error(error.message);
    }
  }
  static async updateEmployeeAllowance(
    employeeId: string,
    data: Partial<CreateEmployeeAllowancePayload>,
    transaction: Transaction
  ) {
    try {
      const result = await employee_allowance.update(
        {
          allowance_name: data.allowanceName,
          allowance_amount: data.allowanceAmount,
          allowance_description: data.allowanceDescription,
          updated_by: data.updatedBy,
          updated_at: new Date(),
        },
        { where: { emp_id: employeeId }, transaction }
      );
      return result;
    } catch (error: any) {
      console.error('Error updating employee allowance:', error.message);
      throw new Error(error.message);
    }
  }

  static async updateDocument(
    employeeId: string,
    data: Partial<CreateDocumentPayload>,
    transaction: Transaction
  ) {
    try {
      const result = await employee_document.update(
        {
          meta_data: data.metaData,
          document_url: data.documentUrl,
          updated_by: data.updatedBy,
          updated_at: new Date(),
        },
        { where: { emp_id: employeeId }, transaction }
      );
      return result;
    } catch (error: any) {
      console.error('Error updating document:', error.message);
      throw new Error(error.message);
    }
  }

  static async softDeleteEmployee(id: string, deletedBy: string, transaction?: Transaction) {
    try {
      // Soft delete employee information
      await employee_information.update(
        {
          is_deleted: true,
          deleted_by: deletedBy,
          deleted_at: new Date(),
          updated_by: deletedBy,
          updated_at: new Date(),
        },
        {
          where: { id },
          transaction,
        }
      );

      // Soft delete employee reporting relationships (where employee is the employee or manager)
      await employee_reporting.update(
        {
          is_deleted: true,
          is_active: false,
          updated_by: deletedBy,
          updated_at: new Date(),
        },
        {
          where: {
            [Op.or]: [
              { employee_id: id },
              { manager_id: id },
            ],
            is_deleted: false,
          },
          transaction,
        }
      );

      // Soft delete org unit employee assignments
      await org_unit_employee.update(
        {
          is_deleted: true,
          is_active: false,
          updated_by: deletedBy,
          updated_at: new Date(),
        },
        {
          where: {
            employee_id: id,
            is_deleted: false,
          },
          transaction,
        }
      );

      // Soft delete org unit head assignments
      await org_unit_head.update(
        {
          is_deleted: true,
          is_active: false,
          updated_by: deletedBy,
          updated_at: new Date(),
        },
        {
          where: {
            employee_id: id,
            is_deleted: false,
          },
          transaction,
        }
      );

      // Soft delete work details
      await employee_work_detail.update(
        {
          is_deleted: true,
          is_active: false,
          updated_by: deletedBy,
          updated_at: new Date(),
        },
        {
          where: {
            emp_id: id,
            is_deleted: false,
          },
          transaction,
        }
      );

      return { success: true };
    } catch (error: any) {
      console.error('Error on Soft Deleting a Employee:', error.message);
      throw new Error(error.message);
    }
  }
}
/* ---------- Helper ---------- */
function buildSearchConditions(search?: string) {
  if (!search) return [];
  return [
    {
      [Op.or]: [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { employee_code: { [Op.iLike]: `%${search}%` } },
      ],
    },
  ];
}

export { Employees };
