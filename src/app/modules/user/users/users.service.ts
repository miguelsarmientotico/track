import { HttpClient, HttpParams, HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { User } from '../../../core/models/User';
import { Observable, map, of, tap, catchError, throwError } from 'rxjs';
import { APP_SETTINGS } from '../../../core/config/app.settings';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private users: User[] = [];
  private usersUrl = inject(APP_SETTINGS).apiUrl + '/users';

  constructor(private http: HttpClient) { }

  getUsers(limit?: number): Observable<User[]> {
    if (this.users.length === 0) {
      const options = new HttpParams().set('limit', limit || 10);
      return this.http.get<User[]>(this.usersUrl, {
        params: options
      }).pipe(
        map(users => {
          this.users = users;
          return users;
        }),
        catchError(this.handleError)
      );
    }
    return of(this.users);
  }

  getUser(id: number): Observable<User> {
    const user = this.users.find(p => p.id === id);
    return of(user!);
  }

  addUser(newUser: Partial<User>): Observable<User> {
    return this.http.post<User>(this.usersUrl, newUser).pipe(
      map(user => {
        this.users.push(user);
        return user;
      })
    );
  }

  updateUser(id: number, price: number): Observable<User> {
    return this.http.patch<User>(`${this.usersUrl}/${id}`, {
      price
    }).pipe(
      map(user => {
        const index = this.users.findIndex(p => p.id === id);
        //this.users[index].price = price;
        return user;
      })
    );
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.usersUrl}/${id}`).pipe(
      tap(() => {
        const index = this.users.findIndex(p => p.id === id);
        this.users.splice(index, 1);
      })
    );
  }

  private handleError(error: HttpErrorResponse) {
    let message = '';

    switch(error.status) {
      case 0:
        message = 'Client error';
        break;
      case HttpStatusCode.InternalServerError:
        message = 'Server error';
        break;
      case HttpStatusCode.BadRequest:
        message = 'Request error';
        break;
      default:
        message = 'Unknown error';
    }

    console.error(message, error.error);

    return throwError(() => error);
  }

}
