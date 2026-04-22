import { useContext } from 'react';
import { TodoContext } from '../store/TodoContext';

export const useTodos = () => useContext(TodoContext);
