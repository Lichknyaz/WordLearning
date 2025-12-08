import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getGroups,
  addGroup,
  deleteGroup,
  getOrCreateFavoritesGroup,
} from "../utils/storage-api";
import { Group } from "../types";

function GroupsList() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [newGroupName, setNewGroupName] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const navigate = useNavigate();

  // Загрузить группы при монтировании компонента
  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      // Создаем группу Favorites если её еще нет
      await getOrCreateFavoritesGroup();
      const groupsList = await getGroups();
      setGroups(groupsList);
    } catch (error) {
      console.error('Failed to load groups:', error);
    }
  };

  // Обработчик создания новой группы
  const handleCreateGroup = async () => {
    if (newGroupName.trim()) {
      try {
        await addGroup(newGroupName);
        await loadGroups();
        setNewGroupName("");
        setShowAddForm(false);
      } catch (error: any) {
        alert(error.message || 'Failed to create group');
      }
    }
  };

  // Обработчик удаления группы
  const handleDeleteGroup = async (groupId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Предотвратить переход на детали группы

    // Проверяем, не пытаются ли удалить группу Favorites
    const groupToDelete = groups.find((g) => g.id === groupId);
    if (groupToDelete?.name === "Favorites") {
      alert("Cannot delete Favorites group!");
      return;
    }

    if (window.confirm("Are you sure you want to delete this group?")) {
      try {
        await deleteGroup(groupId);
        await loadGroups();
      } catch (error: any) {
        alert(error.message || 'Failed to delete group');
      }
    }
  };

  // Переход к деталям группы
  const handleGroupClick = (groupId: string) => {
    navigate(`/groups/${groupId}`);
  };

  return (
    <div>
      <h1>Groups</h1>

      {!showAddForm ? (
        <button
          className="btn btn-primary"
          onClick={() => setShowAddForm(true)}
        >
          Create New Group
        </button>
      ) : (
        <div
          style={{
            marginBottom: "20px",
            background: "white",
            padding: "20px",
            borderRadius: "8px",
          }}
        >
          <div className="form-group">
            <label>Group Name</label>
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleCreateGroup()}
              placeholder="Enter group name"
              autoFocus
            />
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button className="btn btn-primary" onClick={handleCreateGroup}>
              Create
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setShowAddForm(false);
                setNewGroupName("");
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {groups.length === 0 ? (
        <div className="empty-state">
          <p>No groups yet. Create your first group to get started!</p>
        </div>
      ) : (
        <div className="groups-list">
          {groups.map((group) => (
            <div
              key={group.id}
              className="group-card"
              onClick={() => handleGroupClick(group.id)}
            >
              <h3>{group.name}</h3>
              {group.name !== "Favorites" && (
                <button
                  className="btn btn-danger"
                  style={{ marginTop: "10px" }}
                  onClick={(e) => handleDeleteGroup(group.id, e)}
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default GroupsList;
