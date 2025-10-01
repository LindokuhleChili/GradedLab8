import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useProject } from '../context/ProjectContext';

export default function ProjectsScreen({ navigation }) {
  const [projects, setProjects] = useState([]);
  const { setSelectedProject } = useProject();

  useEffect(() => {
    const unsubscribe = onSnapshot(
      query(collection(db, 'projects')),
      (snapshot) => {
        const projectsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setProjects(projectsData);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleProjectPress = (project) => {
    setSelectedProject(project);
    navigation.navigate('Tasks');
  };

  const renderProject = ({ item }) => (
    <TouchableOpacity style={styles.projectItem} onPress={() => handleProjectPress(item)}>
      <Text style={styles.projectName}>{item.name}</Text>
      <Text style={styles.taskCount}>{item.taskCount || 0} tasks</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={projects}
        renderItem={renderProject}
        keyExtractor={(item) => item.id}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  projectItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  projectName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  taskCount: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
});