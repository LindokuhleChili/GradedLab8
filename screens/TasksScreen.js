import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Alert, StyleSheet } from 'react-native';
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useProject } from '../context/ProjectContext';

export default function TasksScreen({ navigation }) {
  const [tasks, setTasks] = useState([]);
  const [newTaskName, setNewTaskName] = useState('');
  const { selectedProject, setSelectedProject } = useProject();

  useEffect(() => {
    if (!selectedProject) return;

    const unsubscribeProject = onSnapshot(
      doc(db, 'projects', selectedProject.id),
      (docSnapshot) => {
        if (!docSnapshot.exists()) {
          Alert.alert('Project Deleted', 'This project has been deleted.', [
            { text: 'OK', onPress: () => navigation.navigate('ProjectsList') }
          ]);
          setSelectedProject(null);
        }
      }
    );

    const unsubscribeTasks = onSnapshot(
      collection(db, 'projects', selectedProject.id, 'tasks'),
      async (snapshot) => {
        const tasksData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setTasks(tasksData);
        
        await updateDoc(doc(db, 'projects', selectedProject.id), {
          taskCount: tasksData.length
        });
      }
    );

    return () => {
      unsubscribeProject();
      unsubscribeTasks();
    };
  }, [selectedProject, navigation, setSelectedProject]);

  const addTask = async () => {
    if (!newTaskName.trim() || !selectedProject) return;

    await addDoc(collection(db, 'projects', selectedProject.id, 'tasks'), {
      name: newTaskName.trim(),
      createdAt: new Date()
    });
    setNewTaskName('');
  };

  const deleteTask = async (taskId) => {
    await deleteDoc(doc(db, 'projects', selectedProject.id, 'tasks', taskId));
  };

  const renderTask = ({ item }) => (
    <View style={styles.taskItem}>
      <Text style={styles.taskName}>{item.name}</Text>
      <TouchableOpacity onPress={() => deleteTask(item.id)} style={styles.deleteButton}>
        <Text style={styles.deleteText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  if (!selectedProject) {
    return (
      <View style={styles.container}>
        <Text>No project selected</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.projectTitle}>{selectedProject.name}</Text>
      
      <View style={styles.addTaskContainer}>
        <TextInput
          style={styles.input}
          value={newTaskName}
          onChangeText={setNewTaskName}
          placeholder="Enter task name"
        />
        <TouchableOpacity onPress={addTask} style={styles.addButton}>
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {tasks.length === 0 ? (
        <Text style={styles.noTasksText}>No tasks found for this project.</Text>
      ) : (
        <FlatList
          data={tasks}
          renderItem={renderTask}
          keyExtractor={(item) => item.id}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  projectTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  addTaskContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 8,
    marginRight: 8,
  },
  addButton: {
    backgroundColor: '#007AFF',
    padding: 8,
    borderRadius: 4,
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  taskItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  taskName: {
    fontSize: 16,
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    padding: 8,
    borderRadius: 4,
  },
  deleteText: {
    color: 'white',
    fontSize: 12,
  },
  noTasksText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginTop: 32,
  },
});