import { query } from '../model/queryModel.js';

export const createQuery = async (data) =>
  query.create(data);

export const getAllQueries = async () =>
  query.find().sort({ createdAt: -1 });

export const getQueryById = async (id) =>
  query.findById(id);

// Used by patient tracking page
export const getQueryByTrackingId = async (trackingId) =>
  query.findOne({ trackingId });

// Used by admin Kanban board — returns pending suggestions + assigned queries
export const getQueriesByDepartment = async (deptName) =>
  query.find({
    $or: [
      { suggestedDepartment: deptName, status: 'Pending' },
      { assignedDepartment:  deptName },
    ],
  }).sort({ createdAt: -1 });

// Department summary counts
export const getDepartmentSummary = async (departments) => {
  return Promise.all(
    departments.map(async (dept) => {
      const [pending, assigned, inProgress, completed] = await Promise.all([
        query.countDocuments({ suggestedDepartment: dept, status: 'Pending' }),
        query.countDocuments({ assignedDepartment: dept,  status: 'Assigned' }),
        query.countDocuments({ assignedDepartment: dept,  status: 'In Progress' }),
        query.countDocuments({ assignedDepartment: dept,  status: 'Completed' }),
      ]);
      return {
        department: dept,
        pending, assigned, inProgress, completed,
        total: pending + assigned + inProgress + completed,
      };
    })
  );
};

// Update status + push to timeline
export const updateQueryStatus = async (id, { status, department, note }) => {
  const timelineEntry = {
    status,
    department: department || '',
    note: note || `Status updated to ${status}.`,
    timestamp: new Date(),
  };

  const updateFields = {
    status,
    $push: { timeline: timelineEntry },
  };
  if (department) updateFields.assignedDepartment = department;

  return query.findByIdAndUpdate(id, updateFields, { new: true });
};

// Used by PATCH /api/queries/tracking/:trackingId/status
export const updateQueryStatusByTrackingId = async (trackingId, { status, department, note }) => {
  const timelineEntry = {
    status,
    department: department || '',
    note: note || `Status updated to ${status}.`,
    timestamp: new Date(),
  };

  const updateFields = {
    status,
    $push: { timeline: timelineEntry },
  };
  if (department) updateFields.assignedDepartment = department;

  return query.findOneAndUpdate({ trackingId }, updateFields, { new: true });
};

export const deleteQuery = async (id) =>
  query.findByIdAndDelete(id);
