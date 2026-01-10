import { Transaction } from 'sequelize';
import { employee_information, project_note } from '@models';
import { AppError } from '@helpers';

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
        attributes: ['id', 'project_id', 'title', 'description', 'created_at', 'created_by'],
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
   * @param {boolean} includeInactive - Whether to include inactive notes (for update operations).
   * @returns {Promise<any>} - Note data.
   */
  static async findById(
    id: string,
    projectId: string,
    includeInactive: boolean = false
  ): Promise<any> {
    try {
      const where: any = {
        id,
        project_id: projectId,
        is_deleted: false,
      };

      // Only check is_active if we're not including inactive notes (for view operations)
      if (!includeInactive) {
        where.is_active = true;
      }

      const noteData = await project_note.findOne({
        where,
        attributes: [
          'id',
          'project_id',
          'title',
          'description',
          'created_at',
          'created_by',
          'is_active',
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
    transaction?: Transaction | null
  ): Promise<any> {
    const now = new Date();

    // Log the data we're trying to insert for debugging
    console.log('[ProjectNotes.createNote] Attempting to create note with:', {
      id: payload.id,
      project_id: payload.projectId,
      title: payload.title,
      description: payload.description,
      created_by: payload.createdBy,
      updated_by: payload.updatedBy,
    });

    // Build the data object - use undefined for optional fields to let Sequelize handle defaults
    const noteData: any = {
      id: payload.id,
      project_id: payload.projectId,
      title: payload.title,
      is_active: true,
      is_deleted: false,
      created_at: now,
      updated_at: now,
    };

    // Only set fields that are provided (let Sequelize use defaults for undefined)
    if (payload.description !== undefined) {
      noteData.description = payload.description || null;
    }
    if (payload.createdBy) {
      noteData.created_by = payload.createdBy;
    } else {
      noteData.created_by = null; // Explicitly set to null if not provided
    }
    if (payload.updatedBy) {
      noteData.updated_by = payload.updatedBy;
    } else {
      noteData.updated_by = null; // Explicitly set to null if not provided
    }

    try {
      console.log('[ProjectNotes.createNote] Creating note with data:', noteData);

      const createOptions: any = {
        returning: true,
      };

      // Only include transaction if provided
      if (transaction) {
        createOptions.transaction = transaction;
      }

      const newNote = await project_note.create(noteData, createOptions);

      if (!newNote) {
        throw new Error('Failed to create note - no result returned');
      }

      console.log('[ProjectNotes.createNote] Note created successfully:', newNote.id);
      return newNote.toJSON();
    } catch (error: any) {
      // Enhanced error logging to catch the FIRST error
      console.error('[ProjectNotes.createNote] Error creating note:', {
        name: error?.name,
        message: error?.message,
        original: error?.original,
        code: error?.original?.code,
        constraint: error?.original?.constraint,
        detail: error?.original?.detail,
        hint: error?.original?.hint,
        sql: error?.sql,
        parameters: error?.parameters,
        table: error?.original?.table,
      });

      // If it's a foreign key constraint error, provide more details
      if (
        error?.name === 'SequelizeForeignKeyConstraintError' ||
        error?.original?.code === '23503'
      ) {
        const constraint = error?.original?.constraint || '';
        const detail = error?.original?.detail || '';
        console.error('[ProjectNotes.createNote] Foreign key constraint violation:', {
          constraint,
          table: error?.original?.table,
          detail,
          hint: error?.original?.hint,
        });

        // Provide specific error message based on constraint
        if (detail.includes('project_id')) {
          throw new AppError(
            400,
            'Invalid project ID. Project does not exist.',
            'INVALID_PROJECT_ID'
          );
        }
        if (detail.includes('created_by') || detail.includes('updated_by')) {
          throw new AppError(
            400,
            'Invalid user ID. User does not exist in auth.users table.',
            'INVALID_USER_ID'
          );
        }
      }

      // If transaction is aborted, provide helpful message
      if (error?.code === '25P02' || error?.original?.code === '25P02') {
        console.error(
          '[ProjectNotes.createNote] Transaction was aborted. This usually means a previous query in the transaction failed.'
        );
        throw new AppError(
          500,
          'Database transaction error. A previous operation failed. Please try again.',
          'TRANSACTION_ABORTED'
        );
      }

      throw error;
    }
  }

  /**
   * Update an existing note.
   * @param {string} id - Note ID.
   * @param {UpdateNotePayload & { projectId?: string }} payload - Update data.
   * @param {Transaction} transaction - Database transaction.
   * @returns {Promise<any>} - Updated note.
   */
  static async updateNote(
    id: string,
    payload: UpdateNotePayload & { projectId?: string },
    transaction: Transaction
  ): Promise<any> {
    try {
      const updateData: any = {};
      if (payload.title !== undefined) updateData.title = payload.title;
      if (payload.description !== undefined) updateData.description = payload.description || null;

      // Always set updated_by and updated_at
      updateData.updated_by = payload.updatedBy || null;
      updateData.updated_at = new Date();

      // Also ensure is_active is set to true when updating (reactivate if inactive)
      updateData.is_active = true;

      // Build WHERE clause - ensure note exists, isn't deleted, and optionally belongs to project
      const where: any = {
        id,
        is_deleted: false, // Only update notes that aren't deleted
      };

      // If projectId is provided, also verify it matches
      if (payload.projectId) {
        where.project_id = payload.projectId;
      }

      // Update with proper WHERE clause
      const [affectedRows] = await project_note.update(updateData, {
        where,
        transaction,
      });

      if (affectedRows === 0) {
        const errorMsg = payload.projectId
          ? `Note with ID ${id} not found for project ${payload.projectId} or has been deleted`
          : `Note with ID ${id} not found or has been deleted`;
        throw new AppError(404, errorMsg, 'NOTE_NOT_FOUND');
      }

      return { id };
    } catch (error: any) {
      if (error instanceof AppError) {
        throw error;
      }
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
