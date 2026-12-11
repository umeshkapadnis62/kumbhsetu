import { Server, Socket } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt';
import { logger } from '../utils/logger';

let ioInstance: Server | null = null;

export const initSocketServer = (io: Server) => {
  ioInstance = io;

  // Socket authentication middleware
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');
    if (!token) {
      // Allow unauthenticated connection to public rooms (like public announcement ticker) if desired,
      // but mark socket as unauthenticated
      socket.data = { isAuthenticated: false, role: 'ANONYMOUS' };
      return next();
    }

    try {
      const decoded = verifyAccessToken(token);
      socket.data = {
        isAuthenticated: true,
        userId: decoded.userId,
        phone: decoded.phone,
        role: decoded.role,
        departmentId: decoded.departmentId,
        familyId: decoded.familyId,
      };
      next();
    } catch (err: any) {
      logger.warn('Socket authentication token invalid', err.message);
      socket.data = { isAuthenticated: false, role: 'ANONYMOUS' };
      next();
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = socket.data;
    logger.info(`Socket client connected: ${socket.id} (Auth: ${user.isAuthenticated}, Role: ${user.role || 'GUEST'})`);

    // Join public announcements room
    socket.join('public_announcements');

    if (user.isAuthenticated && user.userId) {
      // User private room
      socket.join(`user_${user.userId}`);

      // Role rooms
      if (user.role === 'SUPER_ADMIN') {
        socket.join('super_admin');
        socket.join('emergency_room');
      }

      if (user.role === 'DEPARTMENT_ADMIN' && user.departmentId) {
        socket.join(`dept_${user.departmentId}`);
        socket.join('dept_admins');
      }

      if (user.role === 'SECURITY_OFFICER' || user.role === 'VOLUNTEER') {
        socket.join('field_officers');
        socket.join('emergency_room');
      }

      if (user.familyId) {
        socket.join(`family_${user.familyId}`);
      }
    }

    socket.on('disconnect', () => {
      logger.info(`Socket client disconnected: ${socket.id}`);
    });
  });
};

export const getSocketServer = (): Server | null => ioInstance;

/**
 * Real-time event broadcasters
 */
export const socketEvents = {
  // Broadcast new SOS alert to Super Admin, Emergency Dept, and Field Officers
  emitSosAlert: (sosData: any) => {
    if (!ioInstance) return;
    ioInstance.to('emergency_room').to('super_admin').to('field_officers').emit('NEW_SOS_ALERT', {
      timestamp: new Date().toISOString(),
      ...sosData,
    });
  },

  // Notify family members of an emergency or missing person update
  emitFamilyAlert: (familyId: string, alertData: any) => {
    if (!ioInstance) return;
    ioInstance.to(`family_${familyId}`).emit('FAMILY_ALERT', {
      timestamp: new Date().toISOString(),
      ...alertData,
    });
  },

  // Notify a specific user (e.g. status change on their complaint or missing report)
  emitUserUpdate: (userId: string, eventName: string, data: any) => {
    if (!ioInstance) return;
    ioInstance.to(`user_${userId}`).emit(eventName, {
      timestamp: new Date().toISOString(),
      ...data,
    });
  },

  // Broadcast announcement
  emitAnnouncement: (announcement: any) => {
    if (!ioInstance) return;
    ioInstance.to('public_announcements').emit('NEW_ANNOUNCEMENT', announcement);
  },

  // Broadcast dashboard metrics refresh to Admins
  emitMetricsUpdate: () => {
    if (!ioInstance) return;
    ioInstance.to('super_admin').to('dept_admins').emit('METRICS_REFRESH', { timestamp: new Date().toISOString() });
  },
};
