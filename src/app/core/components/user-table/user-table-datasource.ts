import { DataSource } from '@angular/cdk/collections';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { map } from 'rxjs/operators';
import { Observable, of as observableOf, merge } from 'rxjs';

// TODO: Replace this with your own data model type
export interface UserTableItem {
  id: number;
  username: string;
  fullName: string;
  email: string;
  password: string; // En una tabla real, usualmente no mostramos esto
  role: 'ADMIN' | 'USER' | 'MANAGER'; // O simplemente string
}

// TODO: replace this with real data from your application
const EXAMPLE_DATA: UserTableItem[] = [
  { id: 1, username: 'admin', fullName: 'Super Administrador', email: 'admin@greentrack.com', password: 'hashed_pass_001', role: 'ADMIN' },
  { id: 2, username: 'jperez', fullName: 'Juan Pérez', email: 'jperez@greentrack.com', password: 'hashed_pass_002', role: 'MANAGER' },
  { id: 3, username: 'mgomez', fullName: 'María Gómez', email: 'mgomez@greentrack.com', password: 'hashed_pass_003', role: 'USER' },
  { id: 4, username: 'crodriguez', fullName: 'Carlos Rodríguez', email: 'crodriguez@greentrack.com', password: 'hashed_pass_004', role: 'USER' },
  { id: 5, username: 'lfernandez', fullName: 'Lucía Fernández', email: 'lfernandez@greentrack.com', password: 'hashed_pass_005', role: 'USER' },
  { id: 6, username: 'amartinez', fullName: 'Ana Martínez', email: 'amartinez@greentrack.com', password: 'hashed_pass_006', role: 'MANAGER' },
  { id: 7, username: 'dsanchez', fullName: 'David Sánchez', email: 'dsanchez@greentrack.com', password: 'hashed_pass_007', role: 'USER' },
  { id: 8, username: 'jlopez', fullName: 'Jorge López', email: 'jlopez@greentrack.com', password: 'hashed_pass_008', role: 'USER' },
  { id: 9, username: 'sdiaz', fullName: 'Sofía Díaz', email: 'sdiaz@greentrack.com', password: 'hashed_pass_009', role: 'USER' },
  { id: 10, username: 'pruiz', fullName: 'Pedro Ruiz', email: 'pruiz@greentrack.com', password: 'hashed_pass_010', role: 'USER' },
  { id: 11, username: 'eherrera', fullName: 'Elena Herrera', email: 'eherrera@greentrack.com', password: 'hashed_pass_011', role: 'MANAGER' },
  { id: 12, username: 'mcastro', fullName: 'Miguel Castro', email: 'mcastro@greentrack.com', password: 'hashed_pass_012', role: 'USER' },
  { id: 13, username: 'rortiz', fullName: 'Raquel Ortiz', email: 'rortiz@greentrack.com', password: 'hashed_pass_013', role: 'USER' },
  { id: 14, username: 'fjimenez', fullName: 'Fernando Jiménez', email: 'fjimenez@greentrack.com', password: 'hashed_pass_014', role: 'USER' },
  { id: 15, username: 'ivargas', fullName: 'Isabel Vargas', email: 'ivargas@greentrack.com', password: 'hashed_pass_015', role: 'USER' },
  { id: 16, username: 'aramirez', fullName: 'Alejandro Ramírez', email: 'aramirez@greentrack.com', password: 'hashed_pass_016', role: 'ADMIN' },
  { id: 17, username: 'cflores', fullName: 'Carmen Flores', email: 'cflores@greentrack.com', password: 'hashed_pass_017', role: 'USER' },
  { id: 18, username: 'gtorres', fullName: 'Gabriel Torres', email: 'gtorres@greentrack.com', password: 'hashed_pass_018', role: 'USER' },
  { id: 19, username: 'lmorales', fullName: 'Laura Morales', email: 'lmorales@greentrack.com', password: 'hashed_pass_019', role: 'MANAGER' },
  { id: 20, username: 'hnuñez', fullName: 'Héctor Núñez', email: 'hnunez@greentrack.com', password: 'hashed_pass_020', role: 'USER' },
];

/**
 * Data source for the UserTable view. This class should
 * encapsulate all logic for fetching and manipulating the displayed data
 * (including sorting, pagination, and filtering).
 */
export class UserTableDataSource extends DataSource<UserTableItem> {
  data: UserTableItem[] = EXAMPLE_DATA;
  paginator: MatPaginator | undefined;
  sort: MatSort | undefined;

  constructor() {
    super();
  }

  /**
   * Connect this data source to the table. The table will only update when
   * the returned stream emits new items.
   * @returns A stream of the items to be rendered.
   */
  connect(): Observable<UserTableItem[]> {
    if (this.paginator && this.sort) {
      // Combine everything that affects the rendered data into one update
      // stream for the data-table to consume.
      return merge(observableOf(this.data), this.paginator.page, this.sort.sortChange)
        .pipe(map(() => {
          return this.getPagedData(this.getSortedData([...this.data ]));
        }));
    } else {
      throw Error('Please set the paginator and sort on the data source before connecting.');
    }
  }

  /**
   *  Called when the table is being destroyed. Use this function, to clean up
   * any open connections or free any held resources that were set up during connect.
   */
  disconnect(): void {}

  /**
   * Paginate the data (client-side). If you're using server-side pagination,
   * this would be replaced by requesting the appropriate data from the server.
   */
  private getPagedData(data: UserTableItem[]): UserTableItem[] {
    if (this.paginator) {
      const startIndex = this.paginator.pageIndex * this.paginator.pageSize;
      return data.splice(startIndex, this.paginator.pageSize);
    } else {
      return data;
    }
  }

  /**
   * Sort the data (client-side). If you're using server-side sorting,
   * this would be replaced by requesting the appropriate data from the server.
   */
  private getSortedData(data: UserTableItem[]): UserTableItem[] {
    if (!this.sort || !this.sort.active || this.sort.direction === '') {
      return data;
    }

    return data.sort((a, b) => {
      const isAsc = this.sort?.direction === 'asc';
      switch (this.sort?.active) {
        case 'username': return compare(a.username, b.username, isAsc);
        case 'id': return compare(+a.id, +b.id, isAsc);
        default: return 0;
      }
    });
  }
}

/** Simple sort comparator for example ID/Name columns (for client-side sorting). */
function compare(a: string | number, b: string | number, isAsc: boolean): number {
  return (a < b ? -1 : 1) * (isAsc ? 1 : -1);
}
