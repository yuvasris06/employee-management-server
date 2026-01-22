import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { employee_information, employee_informationId } from './employee_information';
import type { project, projectId } from './project';
import type { user, userId } from './user';

export interface project_team_memberAttributes {
  id: string;
  project_id: string;
  employee_id: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
}

export type project_team_memberPk = 'id';
export type project_team_memberId = project_team_member[project_team_memberPk];
export type project_team_memberOptionalAttributes =
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type project_team_memberCreationAttributes = Optional<
  project_team_memberAttributes,
  project_team_memberOptionalAttributes
>;

export class project_team_member
  extends Model<project_team_memberAttributes, project_team_memberCreationAttributes>
  implements project_team_memberAttributes
{
  id!: string;
  project_id!: string;
  employee_id!: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;

  // project_team_member belongsTo employee_information via employee_id
  employee!: employee_information;
  getEmployee!: Sequelize.BelongsToGetAssociationMixin<employee_information>;
  setEmployee!: Sequelize.BelongsToSetAssociationMixin<
    employee_information,
    employee_informationId
  >;
  createEmployee!: Sequelize.BelongsToCreateAssociationMixin<employee_information>;
  // project_team_member belongsTo project via project_id
  project!: project;
  getProject!: Sequelize.BelongsToGetAssociationMixin<project>;
  setProject!: Sequelize.BelongsToSetAssociationMixin<project, projectId>;
  createProject!: Sequelize.BelongsToCreateAssociationMixin<project>;
  // project_team_member belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // project_team_member belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // project_team_member belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;

  static initModel(sequelize: Sequelize.Sequelize): typeof project_team_member {
    return project_team_member.init(
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        project_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'projects',
            key: 'id',
          },
        },
        employee_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'employee_informations',
            key: 'id',
          },
        },
        is_active: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: true,
        },
        is_deleted: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        created_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        updated_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        deleted_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        deleted_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        sequelize,
        tableName: 'project_team_members',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'idx_project_team_members_employee_id',
            fields: [{ name: 'employee_id' }],
          },
          {
            name: 'idx_project_team_members_is_active',
            fields: [{ name: 'is_active' }],
          },
          {
            name: 'idx_project_team_members_is_deleted',
            fields: [{ name: 'is_deleted' }],
          },
          {
            name: 'idx_project_team_members_project_id',
            fields: [{ name: 'project_id' }],
          },
          {
            name: 'project_team_members_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
