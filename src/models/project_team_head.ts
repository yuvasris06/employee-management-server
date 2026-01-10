import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { employee_information, employee_informationId } from './employee_information';
import type { project, projectId } from './project';
import type { user, userId } from './user';

export interface project_team_headAttributes {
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

export type project_team_headPk = 'id';
export type project_team_headId = project_team_head[project_team_headPk];
export type project_team_headOptionalAttributes =
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type project_team_headCreationAttributes = Optional<
  project_team_headAttributes,
  project_team_headOptionalAttributes
>;

export class project_team_head
  extends Model<project_team_headAttributes, project_team_headCreationAttributes>
  implements project_team_headAttributes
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

  // project_team_head belongsTo employee_information via employee_id
  employee!: employee_information;
  getEmployee!: Sequelize.BelongsToGetAssociationMixin<employee_information>;
  setEmployee!: Sequelize.BelongsToSetAssociationMixin<
    employee_information,
    employee_informationId
  >;
  createEmployee!: Sequelize.BelongsToCreateAssociationMixin<employee_information>;
  // project_team_head belongsTo project via project_id
  project!: project;
  getProject!: Sequelize.BelongsToGetAssociationMixin<project>;
  setProject!: Sequelize.BelongsToSetAssociationMixin<project, projectId>;
  createProject!: Sequelize.BelongsToCreateAssociationMixin<project>;
  // project_team_head belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // project_team_head belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // project_team_head belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;

  static initModel(sequelize: Sequelize.Sequelize): typeof project_team_head {
    return project_team_head.init(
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
        tableName: 'project_team_heads',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'idx_project_team_heads_employee_id',
            fields: [{ name: 'employee_id' }],
          },
          {
            name: 'idx_project_team_heads_is_active',
            fields: [{ name: 'is_active' }],
          },
          {
            name: 'idx_project_team_heads_is_deleted',
            fields: [{ name: 'is_deleted' }],
          },
          {
            name: 'idx_project_team_heads_project_id',
            fields: [{ name: 'project_id' }],
          },
          {
            name: 'project_team_heads_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
