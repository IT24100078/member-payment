import React, { useState, useCallback } from "react";
import MembersList from "./MembersList";
import MemberCreate from "./MemberCreate";
import MemberEdit from "./MemberEdit";

const Members = () => {
  const [createModal, setCreateModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [member, setMember] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCreate = useCallback(() => {
    setCreateModal(true);
  }, []);

  const handleEdit = useCallback((record) => {
    setMember(record);
    setEditModal(true);
  }, []);

  const handleSuccess = useCallback(() => {
    setRefreshKey((k) => k + 1);
    setCreateModal(false);
    setEditModal(false);
    setMember(null);
  }, []);

  const handleClose = useCallback(() => {
    setCreateModal(false);
    setEditModal(false);
    setMember(null);
  }, []);

  return (
    <div>
      <MembersList 
        key={refreshKey} 
        onEdit={handleEdit} 
        onCreate={handleCreate} 
      />
      <MemberCreate 
        open={createModal} 
        onClose={handleClose} 
        onSuccess={handleSuccess} 
      />
      <MemberEdit 
        open={editModal} 
        onClose={handleClose} 
        onSuccess={handleSuccess} 
        member={member}
      />
    </div>
  );
};

export default Members;