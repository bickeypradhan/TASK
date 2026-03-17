import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-task-manager',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './task-manager.component.html',
  styleUrl: './task-manager.component.css'
})
export class TaskManagerComponent implements OnInit {
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  activeFilter: string = 'all';

  // New task form
  newTitle: string = '';
  newDescription: string = '';
  newStatus: 'pending' | 'in-progress' | 'completed' = 'pending';

  // Edit state
  editingTask: Task | null = null;
  editTitle: string = '';
  editDescription: string = '';
  editStatus: 'pending' | 'in-progress' | 'completed' = 'pending';

  showForm: boolean = false;

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.applyFilter();
      },
      error: (err) => console.error('Failed to load tasks:', err)
    });
  }

  applyFilter(): void {
    if (this.activeFilter === 'all') {
      this.filteredTasks = [...this.tasks];
    } else {
      this.filteredTasks = this.tasks.filter(t => t.status === this.activeFilter);
    }
  }

  setFilter(filter: string): void {
    this.activeFilter = filter;
    this.applyFilter();
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.resetForm();
    }
  }

  resetForm(): void {
    this.newTitle = '';
    this.newDescription = '';
    this.newStatus = 'pending';
  }

  addTask(): void {
    if (!this.newTitle.trim()) return;

    const task: Partial<Task> = {
      title: this.newTitle.trim(),
      description: this.newDescription.trim(),
      status: this.newStatus
    };

    this.taskService.createTask(task).subscribe({
      next: () => {
        this.resetForm();
        this.showForm = false;
        this.loadTasks();
      },
      error: (err) => console.error('Failed to create task:', err)
    });
  }

  startEdit(task: Task): void {
    this.editingTask = task;
    this.editTitle = task.title;
    this.editDescription = task.description;
    this.editStatus = task.status;
  }

  cancelEdit(): void {
    this.editingTask = null;
  }

  saveEdit(): void {
    if (!this.editingTask || !this.editTitle.trim()) return;

    const updated: Partial<Task> = {
      title: this.editTitle.trim(),
      description: this.editDescription.trim(),
      status: this.editStatus
    };

    this.taskService.updateTask(this.editingTask._id!, updated).subscribe({
      next: () => {
        this.editingTask = null;
        this.loadTasks();
      },
      error: (err) => console.error('Failed to update task:', err)
    });
  }

  deleteTask(id: string): void {
    this.taskService.deleteTask(id).subscribe({
      next: () => this.loadTasks(),
      error: (err) => console.error('Failed to delete task:', err)
    });
  }

  getStatusClass(status: string): string {
    return `status-${status}`;
  }

  getStatusLabel(status: string): string {
    return status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ');
  }

  getTaskCount(status: string): number {
    if (status === 'all') return this.tasks.length;
    return this.tasks.filter(t => t.status === status).length;
  }
}
