import { HttpClient } from '@angular/common/http';
import { Injectable, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Task } from '../models/task';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  constructor(private http: HttpClient) {}

  private url = 'http://localhost:8080/tasks';

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.url);
  }

  create(task: Task): Observable<Task[]> {
    return this.http.post<Task[]>(this.url, task);
  }

  deleteById(id: any) {
    return this.http.delete(`${this.url}/${id}`);
  }
}
