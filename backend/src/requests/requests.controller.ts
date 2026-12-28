import { Body, Controller, Get, Post, Patch, UseGuards, Req, Param , Query, Headers} from '@nestjs/common';
import { RequestsService } from './requests.service.js';
import { CreateRequestDto } from './dto/create-request.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { UpdateRequestDto } from './dto/update-requests.dto.js';
import { UpdateRequestStatusDto } from './dto/update-requests-status.dto.js';
import { GetRequestsQueryDto } from './dto/get-requests-query.dto.js';
import { AssignDepartmentDto } from './dto/assign-department.dto.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { RequestResponseDto } from './dto/request-response.dto.js';
import { PaginatedRequestsResponseDto } from './dto/paginated-requests-response.dto.js';
import { RequestStatusHistoryResponseDto } from './dto/request-status-history-response.dto.js';
import { CommentResponseDto } from './dto/comment-response.dto.js';
import { RequestEditHistoryResponseDto } from './dto/request-edit-history-response.dto.js';


import {  ApiTags,  ApiOperation,  ApiResponse, ApiOkResponse,  ApiBearerAuth,  ApiQuery,} from '@nestjs/swagger';
import { ApiCreatedResponse } from '@nestjs/swagger';



@ApiTags('Requests')
@Controller('requests')
export class RequestsController {

   constructor(
      private readonly requestsService: RequestsService,
   ) {}
      
      // get requests 
      @UseGuards(JwtAuthGuard)
      @Get()
      @ApiBearerAuth()
      @ApiOperation({ summary: 'Get requests with filters and pagination' })
      @ApiResponse({ 
         description: 'Requests retrieved successfully',
         type: PaginatedRequestsResponseDto, 
      })
      @ApiResponse({ status: 401, description: 'Unauthorized' })
      getRequests(
         @Req() request: { user: { sub: string; role: string } },
         @Query() query: GetRequestsQueryDto,
         @Query('departmentId') departmentId: string | undefined,
      ) {
            return this.requestsService.getRequests( 
               query.status,
               query.search,
               query.priority,
               query.sortBy,
               query.order,
               query.page?.toString(),
               query.limit?.toString(),
               departmentId,
               request.user.sub,   
               request.user.role  );
               
      }

      //to show the  overrdue request
      @UseGuards(JwtAuthGuard)
      @Get('overdue')
      @ApiBearerAuth()
      @ApiOperation({ summary: 'Get overdue requests with pagination' })
      @ApiResponse({ status: 200, description: 'Overdue requests retrieved successfully' })
      @ApiResponse({ status: 401, description: 'Unauthorized' })
      getOverdueRequests(
         @Req() request: { user: { sub: string; role: string } },
         @Query() query: GetRequestsQueryDto,
      ) {
         console.log('OVERDUE ENDPOINT HIT');
         return this.requestsService.getOverdueRequests(
            request.user.sub,
            request.user.role,
            query.page?.toString(),
            query.limit?.toString(),
         );
         
      }



      // to get any result of requets with id
      @UseGuards(JwtAuthGuard)    
      @Get(':id')
      @ApiBearerAuth()
      @ApiOperation({ summary: 'Get a request by ID' })
      @ApiOkResponse({
         description: 'Request retrieved successfully',
         type: RequestResponseDto,
         example: {
            id: 'clx123abc456',
            title: 'Laptop not working',
            description: 'My laptop does not turn on.',
            priority: 'HIGH',
            status: 'OPEN',
            createdById: 'user123',
            dueDate: '2026-11-03T10:30:00.000Z',
            createdAt: '2026-11-02T10:30:00.000Z',
         },
      })
      @ApiResponse({ status: 401, description: 'Unauthorized' })
      @ApiResponse({ status: 403, description: 'Forbidden' })
      @ApiResponse({ status: 404, description: 'Request not found' })
      getRequestsById( 
         @Param('id') id: string,
         @Req() request: { user: { sub: string; role: string } },
      ) {
         return this.requestsService.getRequestsById( id, request.user.sub, request.user.role);
      }


      //to return requests history status
      @UseGuards(JwtAuthGuard)
      @Get(':id/history')
      @ApiBearerAuth()
      @ApiOperation({ summary: 'Get request status history' })
      @ApiOkResponse({
         description: 'Request history retrieved successfully',
         type: RequestStatusHistoryResponseDto,
         isArray: true
      })
      @ApiResponse({ status: 401, description: 'Unauthorized' })
      @ApiResponse({ status: 403, description: 'Forbidden' })
      @ApiResponse({ status: 404, description: 'Request not found' })
      getRequestHistory(
            @Param('id') id: string,
            @Req() request: { user: { sub: string; role: string } },
         ) {
            return this.requestsService.getRequestHistory(
               id,
               request.user.sub,
               request.user.role,
            );
         }

         

      //to  return the edited histroy status
      @UseGuards(JwtAuthGuard)
      @Get(':id/edit-history')
      @ApiBearerAuth()
      @ApiOperation({ summary: 'Get request edit history' })
      @ApiOkResponse({
         description: 'Edit history retrieved successfully',
         type: RequestEditHistoryResponseDto,
         isArray: true,
      })
      @ApiResponse({ status: 401, description: 'Unauthorized' })
      @ApiResponse({ status: 403, description: 'Forbidden' })
      @ApiResponse({ status: 404, description: 'Request not found' })
      getRequestEditHistory(
         @Param('id') id: string,
         @Req() request: { user: { sub: string; role: string } },
      ) {
            return this.requestsService.getRequestEditHistory(
               id,
               request.user.sub,
               request.user.role,
            );
         }
      

         
      //to create a requests
      @UseGuards(JwtAuthGuard)
      @Post()
      @ApiCreatedResponse({
         description: 'Request created successfully',
         type: RequestResponseDto,
         example: {
            id: 'clx123abc456',
            title: 'Laptop not working',
            description: 'My laptop does not turn on.',
            priority: 'HIGH',
            status: 'OPEN',
            createdById: 'user123',
            dueDate: '2026-11-03T10:30:00.000Z',
            createdAt: '2026-11-02T10:30:00.000Z'
         },
      })
      @ApiBearerAuth()
      @ApiOperation({ summary: 'Create a new request' })
      @ApiResponse({ status: 201, description: 'Request created successfully' })
      @ApiResponse({ status: 400, description: 'Invalid request data' })
      @ApiResponse({ status: 401, description: 'Unauthorized' })
      createRequest(
            @Body() createRequestDto: CreateRequestDto,
            @Req() request: Request & { user: { sub: string; role: string } },
            @Headers('idempotency-key') idempotencyKey: string
      ) {
            return this.requestsService.createRequest( createRequestDto, request.user.sub, idempotencyKey);
      }

      // @Post()
      // createRequest(@Body() createRequestDto: CreateRequestDto) {
      //    return this.requestsService.createRequest(createRequestDto);
      // }

      //update requests 
      @UseGuards(JwtAuthGuard)
      @Patch(':id')
      @ApiBearerAuth()
      @ApiOperation({ summary: 'Update request details' })
      @ApiOkResponse({ 
         description: 'Request updated successfully',
         type: RequestResponseDto, 
         example: {
            id: 'clx123abc456',
            title: 'Laptop screen issue',
            description: 'My laptop does not turn on.',
            priority: 'MEDIUM',
            status: 'OPEN',
            createdById: 'user123',
            dueDate: '2026-11-03T10:30:00.000Z',
            createdAt: '2026-11-02T10:30:00.000Z',
         },
      })
      @ApiResponse({ status: 400, description: 'Invalid request data' })
      @ApiResponse({ status: 401, description: 'Unauthorized' })
      @ApiResponse({ status: 403, description: 'Forbidden' })
      @ApiResponse({ status: 404, description: 'Request not found' })
      updateRequest(
            @Param('id') id: string,
            @Body() updateRequestDto: UpdateRequestDto,
            @Req() request: { user: { sub: string; role: string } },
      ) {
         return this.requestsService.updateRequest( 
            id, 
            updateRequestDto, 
            request.user.sub,
            request.user.role,);
      }

      //to update the request status
      @UseGuards(JwtAuthGuard)
      @Patch(':id/status')
      @ApiBearerAuth()
      @ApiOperation({ summary: 'Update request status' })
      @ApiOkResponse({
         description: 'Request status updated successfully',
         type: RequestResponseDto,
         example: {
            id: 'clx123abc456',
            title: 'Laptop not working',
            description: 'My laptop does not turn on.',
            priority: 'HIGH',
            status: 'IN_PROGRESS',
            createdById: 'user123',
            dueDate: '2026-11-03T10:30:00.000Z',
            createdAt: '2026-11-02T10:30:00.000Z',
         },
      })
      @ApiResponse({ status: 400, description: 'Invalid status or reason' })
      @ApiResponse({ status: 401, description: 'Unauthorized' })
      @ApiResponse({ status: 403, description: 'Forbidden' })
      @ApiResponse({ status: 404, description: 'Request not found' })
      updateRequestStatus(
            @Param('id') id: string,
            @Body() updateRequestStatusDto: UpdateRequestStatusDto,
            @Req() request: { user: { sub: string; role: string } },
      ) {
               return this.requestsService.updateRequestStatus( 
                  id, 
                  updateRequestStatusDto,
                  request.user.sub,
                  request.user.role,
               );
      }

      //assign the department 
      @UseGuards(JwtAuthGuard)
      @Patch(':id/department')
      @ApiBearerAuth()
      @ApiOperation({ summary: 'Assign a request to a department' })
      @ApiOkResponse({
         description: 'Department assigned successfully',
         type: RequestResponseDto,
         example: {
            id: 'clx123abc456',
            title: 'Laptop not working',
            description: 'My laptop does not turn on.',
            priority: 'HIGH',
            status: 'OPEN',
            createdById: 'user123',
            dueDate: '2026-11-03T10:30:00.000Z',
            createdAt: '2026-11-02T10:30:00.000Z',
         }
      })
      @ApiResponse({ status: 400, description: 'Invalid department or reason' })
      @ApiResponse({ status: 401, description: 'Unauthorized' })
      @ApiResponse({ status: 403, description: 'Forbidden' })
      @ApiResponse({ status: 404, description: 'Request not found' })
      assignDepartment(
         @Param('id') id: string,
         @Body() dto: AssignDepartmentDto,
            @Req() request: { user: { sub: string; role: string } },
      ) {
         
         return this.requestsService.assignDepartment(
            id,
            dto.departmentId,
            request.user.role,
            dto.reason,
            request.user.sub,
         );
      }


      //history of assign department onto  request
      @UseGuards(JwtAuthGuard)
      @Get(':id/department-history')
      @ApiBearerAuth()
      @ApiOperation({ summary: 'Get department assignment history' })
      @ApiResponse({ status: 200, description: 'Department history retrieved successfully' })
      @ApiResponse({ status: 401, description: 'Unauthorized' })
      @ApiResponse({ status: 403, description: 'Forbidden' })
      @ApiResponse({ status: 404, description: 'Request not found' })
      getDepartmentAssignmentHistory(
         @Param('id') id: string,
         @Req() request: { user: { sub: string; role: string } },
      ) {
         return this.requestsService.getDepartmentAssignmentHistory(
            id,
            request.user.sub,
            request.user.role,
         );
      }
      

      //to create the comment
      @UseGuards(JwtAuthGuard)
      @Post(':id/comments')
      @ApiBearerAuth()
      @ApiOperation({ summary: 'Add a comment to a request' })
      @ApiCreatedResponse({
         description: 'Comment added successfully',
         type: CommentResponseDto,
         example: {
            id: 'comment123',
            message: 'I have checked the issue and started working on it.',
            requestId: 'clx123abc456',
            userId: 'user123',
            createdAt: '2026-11-02T10:30:00.000Z',
            user: {
               id: 'user123',
               name: 'Anchal',
               role: 'EMPLOYEE',
            },
         },
      })
      @ApiResponse({ status: 400, description: 'Invalid comment data' })
      @ApiResponse({ status: 401, description: 'Unauthorized' })
      @ApiResponse({ status: 403, description: 'Forbidden' })
      @ApiResponse({ status: 404, description: 'Request not found' })
      addComment(
         @Param('id') id: string,
         @Body() createCommentDto: CreateCommentDto,
         @Req() request: { user: { sub: string; role: string } },
      ) {
            return this.requestsService.addComment(
               id,
               request.user.sub,
               request.user.role,
               createCommentDto.message,
            );
         }


         //get the comments 
         @UseGuards(JwtAuthGuard)
         @Get(':id/comments')
         @ApiBearerAuth()
         @ApiOperation({ summary: 'Get comments for a request' })
         @ApiOkResponse({
            description: 'Comments retrieved successfully',
            type: CommentResponseDto,
            isArray: true,
         })
         @ApiResponse({ status: 401, description: 'Unauthorized' })
         @ApiResponse({ status: 403, description: 'Forbidden' })
         @ApiResponse({ status: 404, description: 'Request not found' })
         getComments(
            @Param('id') id: string,
            @Req() request: { user: { sub: string; role: string } },
         ) {
            return this.requestsService.getComments(
               id,
               request.user.sub,
               request.user.role,
               
            );
         }
}

