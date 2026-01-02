import { Transaction } from 'sequelize';
import { employee_information } from '@models';
import { project_note } from '../models/project_note';

/* ---------- Payload Interfaces ---------- */
interface CreateNotePayload {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  createdBy: string;
  updatedBy: string;
}

interface UpdateNotePayload {
  title?: string;
  description?: string;
  updatedBy: string;
}

interface FindAllOptions {
  projectId: string;
  workspaceId: string;
}

class ProjectNotes {
  /**
   * Find all notes for a project.
   * @param {FindAllOptions} options - Query options.
   * @returns {Promise<any[]>} - List of notes.
   */
  static async findAll(options: FindAllOptions): Promise<any[]> {
    try {
      const { projectId, workspaceId } = options;

      const notes = await project_note.findAll({
        where: {
          project_id: projectId,
          is_active: true,
          is_deleted: false,
        },
        attributes: [
          'id',
          'project_id',
          'title',
          'description',
          'created_at',
          'created_by',
        ],
        order: [['created_at', 'DESC']],
      });

      // Resolve created_by user names
      const resolvedNotes = await Promise.all(
        notes.map(async (note: any) => {
          const noteData: any = note.toJSON();

          // Resolve created_by name
          if (noteData.created_by) {
            try {
              const employee = await employee_information.findOne({
                where: {
                  user_id: noteData.created_by,
                  workspace_id: workspaceId,
                  is_deleted: false,
                },
                attributes: ['name'],
                raw: false,
              });

              if (employee) {
                const json = employee.toJSON ? employee.toJSON() : employee;
                noteData.created_by_name = json.name;
              }
            } catch (error) {
              console.error('Error resolving created_by name:', error);
            }
          }

          // Format date
          if (noteData.created_at) {
            noteData.date = new Date(noteData.created_at).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });
          }

          return noteData;
        })
      );

      return resolvedNotes;
    } catch (error: any) {
      console.error('Error in ProjectNotes.findAll:', error);
      throw error;
    }
  }

  /**
   * Find a note by ID.
   * @param {string} id - Note ID.
   * @param {string} projectId - Project ID.
   * @returns {Promise<any>} - Note data.
   */
  static async findById(id: string, projectId: string): Promise<any> {
    try {
      const noteData = await project_note.findOne({
        where: {
          id,
          project_id: projectId,
          is_deleted: false,
        },
        attributes: [
          'id',
          'project_id',
          'title',
          'description',
          'created_at',
          'created_by',
        ],
      });

      return noteData ? noteData.toJSON() : null;
    } catch (error: any) {
      console.error('Error in ProjectNotes.findById:', error);
      throw error;
    }
  }

  /**
   * Create a new note.
   * @param {CreateNotePayload} payload - Note creation data.
   * @param {Transaction} transaction - Database transaction.
   * @returns {Promise<any>} - Created note.
   */
  static async createNote(
    payload: CreateNotePayload,
    transaction: Transaction
  ): Promise<any> {
    try {
      const newNote = await project_note.create(
        {
          id: payload.id,
          project_id: payload.projectId,
          title: payload.title,
          description: payload.description,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return newNote.toJSON();
    } catch (error: any) {
      console.error('Error in ProjectNotes.createNote:', error);
      throw error;
    }
  }

  /**
   * Update an existing note.
   * @param {string} id - Note ID.
   * @param {UpdateNotePayload} payload - Update data.
   * @param {Transaction} transaction - Database transaction.
   * @returns {Promise<any>} - Updated note.
   */
  static async updateNote(
    id: string,
    payload: UpdateNotePayload,
    transaction: Transaction
  ): Promise<any> {
    try {
      const updateData: any = {};
      if (payload.title !== undefined) updateData.title = payload.title;
      if (payload.description !== undefined) updateData.description = payload.description;
      updateData.updated_by = payload.updatedBy;
      updateData.updated_at = new Date();

      await project_note.update(updateData, {
        where: { id },
        transaction,
      });

      return { id };
    } catch (error: any) {
      console.error('Error in ProjectNotes.updateNote:', error);
      throw error;
    }
  }

  /**
   * Soft delete a note.
   * @param {string} id - Note ID.
   * @param {string} deletedBy - User ID who deleted the note.
   * @returns {Promise<void>}
   */
  static async softDeleteNote(id: string, deletedBy: string): Promise<void> {
    try {
      await project_note.update(
        {
          is_deleted: true,
          deleted_by: deletedBy,
          deleted_at: new Date(),
        },
        {
          where: { id },
        }
      );
    } catch (error: any) {
      console.error('Error in ProjectNotes.softDeleteNote:', error);
      throw error;
    }
  }
}

export { ProjectNotes };

