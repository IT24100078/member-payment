import React, { useState, useCallback } from "react";
import MembershipsList from "./MembershipsList";
import MembershipCreate from "./MembershipCreate";

const Memberships = () => {
  const [createModal, setCreateModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCreate = useCallback(() => {
    setCreateModal(true);
  }, []);

  const handleSuccess = useCallback(() => {
    setRefreshKey((k) => k + 1);
    setCreateModal(false);
  }, []);

  const handleClose = useCallback(() => {
    setCreateModal(false);
  }, []);

  return (
    <div>
      <MembershipsList 
        key={refreshKey} 
        onCreate={handleCreate} 
      />
      <MembershipCreate 
        open={createModal} 
        onClose={handleClose} 
        onSuccess={handleSuccess} 
      />
    </div>
  );
};

export default Memberships;