import { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Logger, handleResponse, responseType } from '@helpers';
import { createAsset } from '@interactors';
import { postRequestInfo } from '@mappers';

export async function CREATE_ASSET(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    // -----------------------------
    //  MAPPERS
    // -----------------------------
    const { workspaceId, decodedToken, ...rest } = postRequestInfo(request);
    const body = request.body as any;

    // -----------------------------
    //  VALIDATION
    // -----------------------------
    if (!body.assetName || !body.uniqueId) {
      return handleResponse(request, reply, responseType.BAD_REQUEST, {
        error: { message: 'assetName and uniqueId are required fields' },
      });
    }

    // -----------------------------
    //  INTERACTOR
    // -----------------------------
    const result = await createAsset({
      ...rest,
      assetName: body.assetName,
      modelName: body.modelName,
      category: body.category,
      assetType: body.assetType,
      uniqueId: body.uniqueId,
      assignedFrom: body.assignedFrom,
      amount: body.amount,
      identificationName: body.identificationName,
      identificationType: body.identificationType,
      assignedTo: body.assignedTo,
      maintainedBy: body.maintainedBy,
      assignedBy: body.assignedBy,
      remark: body.remark,
      images: body.images,
      createdBy: decodedToken?.userId,
      workspaceId,
    });

    // -----------------------------
    //  RESPONSE
    // -----------------------------
    return handleResponse(request, reply, responseType?.OK, {
      data: result,
    });
  } catch (error: any) {
    // -----------------------------
    //  ERROR HANDLING
    // -----------------------------
    Logger.error(request, error.message, error);

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        isError: true,
        message: error.message,
        code: error.code,
        origin: request.url,
        timestamp: new Date(),
      });
    }

    return handleResponse(request, reply, responseType?.INTERNAL_SERVER_ERROR, {
      error: {
        message: error?.message || 'Asset creation failed',
      },
    });
  }
}
