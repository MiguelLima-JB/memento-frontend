import { Component, computed, inject, signal } from '@angular/core';
import { TaskService } from '../services/task-service';
import { Task } from '../models/task';
import { CheckboxStateService } from '../services/checkbox-state-service';

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  constructor(private taskService: TaskService) {}

  totalTasks: number = 0;
  periodTask: string = '';
  checkboxState = inject(CheckboxStateService);

  // Get Current Day
  date: Date = new Date();
  currentDay = this.date.toLocaleDateString('en-US', { weekday: 'long' });

  // Memento API
  tasks = signal<Task[]>([]);
  selecionados = new Set<number>();
  totalChecked?: number;

  ngOnInit() {
    this.taskService.getTasks().subscribe((tasks) => {
      this.tasks.set(tasks);
      this.totalTasks = this.tasks().length;
    });

    this.totalChecked = this.checkboxState.totalChecked();
  }

  // Adicionar tasks
  addTask(inputValue: string) {
    const newTask: Task = { content: inputValue, period: this.periodTask };

    this.taskService.create(newTask).subscribe({
      next: () => {
        console.log('Task created!!');
        window.location.reload();
      },

      error: (err) => {
        console.error('Error on creating', err);
      },
    });
  }

  // Salvar Ids de checkboxes selecionados
  onCheckboxChange(id: number, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.checkboxState.setChecked(id, checked);
    this.totalChecked = this.checkboxState.totalChecked();

    if (checked) {
      this.selecionados.add(id);
    } else {
      this.selecionados.delete(id);
    }

    console.log(this.checkboxState.isChecked(id));
  }

  // Deletar checkboxes selecionados
  deleteSelectedTasks() {
    if (this.selecionados.size === 0) return;

    const ids = Array.from(this.selecionados);

    this.taskService.deleteById(ids).subscribe({
      next: () => {
        this.tasks.set(this.tasks().filter((task) => !this.selecionados.has(task.id)));

        alert('Task deleted!!');
        window.location.reload();
      },

      error: (err) => {
        console.log(err);
      },
    });
  }

  // Paginação - Tasks
  totalTasksOnPage: number = 6;
  currentPage = signal<number>(1);

  tasksOnPage = computed(() => {
    const home = (this.currentPage() - 1) * this.totalTasksOnPage;

    const end = home + this.totalTasksOnPage;

    return this.tasks().slice(home, end);
  });

  totalPage = computed(() => {
    return Math.ceil(this.tasks().length / this.totalTasksOnPage);
  });

  nextPage(): void {
    if (this.currentPage() < this.totalPage()) {
      this.currentPage.update((p) => p + 1);
    }
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update((p) => p - 1);
    }
  }
}
