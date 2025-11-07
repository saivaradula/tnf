import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable()
export class DummyService {
  constructor(private http: HttpClient) {}

  getLoggedInUser(): Promise<any> {
    return this.http
      .get<any>(`${environment.apiVersionUrl}/Dummy/getLoggedInUser`)
      .toPromise();
  }

  getTokenUsingRefreshToken(
    refreshToken: string,
    clientId: string
  ): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });

    const body = new HttpParams()
      .set('grant_type', 'refresh_token')
      .set('refresh_token', refreshToken)
      .set('scope', 'capium_myadmin_api openid offline_access')
      .set('client_id', clientId);

    return this.http.post(
      `${environment.stsServerUrl}/connect/token`,
      body.toString(),
      { headers }
    );
  }
}
