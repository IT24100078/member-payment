import React, { useState, useCallback } from "react";
import WorkoutsList from "./WorkoutsList";
import WorkoutCreate from "./WorkoutCreate";
import WorkoutEdit from "./WorkoutEdit";

const Workouts = () => {
  const [createModal, setCreateModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [workout, setWorkout] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCreate = useCallback(() => {
    setCreateModal(true);
  }, []);

  const handleEdit = useCallback((record) => {
    setWorkout(record);
    setEditModal(true);
  }, []);

  const handleSuccess = useCallback(() => {
    setRefreshKey((k) => k + 1);
    setCreateModal(false);
    setEditModal(false);
    setWorkout(null);
  }, []);

  const handleClose = useCallback(() => {
    setCreateModal(false);
    setEditModal(false);
    setWorkout(null);
  }, []);

  return (
    <div>
      <WorkoutsList 
        key={refreshKey} 
        onEdit={handleEdit} 
        onCreate={handleCreate} 
      />
      <WorkoutCreate 
        open={createModal} 
        onClose={handleClose} 
        onSuccess={handleSuccess} 
      />
      <WorkoutEdit 
        open={editModal} 
        onClose={handleClose} 
        onSuccess={handleSuccess} 
        workout={workout}
      />
    </div>
  );
};

export default Workouts;