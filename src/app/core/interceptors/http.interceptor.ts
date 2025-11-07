import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Injectable } from '@angular/core';

import { OidcSecurityService } from 'angular-auth-oidc-client';
import { CookieService } from 'ngx-cookie-service';
import { Observable } from 'rxjs/internal/Observable';
import { tap } from 'rxjs/operators';

@Injectable()
export class CustomHttpInterceptor implements HttpInterceptor {
  constructor(
    public oidcSecurityService: OidcSecurityService,
    private cookieService: CookieService
  ) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    let apiReq = request.clone({ url: request.url });
    const token = this.cookieService.get('newToken')
      ? this.cookieService.get('newToken')
      : this.oidcSecurityService.getToken();
    const authToken = 'Bearer ' + token;

    apiReq = apiReq.clone({
      setHeaders: {
        Authorization: authToken ? authToken : '',
        'Access-Control-Allow-Origin': '*',
        'Ocp-Apim-Subscription-Key': '7be5d168a2954a78af1e11a8970c7136',
        userid: this.cookieService.get('userId'),
        businessid: this.cookieService.get('businessid'),
      },
    });

    return next.handle(apiReq).pipe(
      tap((event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {
          if (event.status === 401) {
            this.oidcSecurityService.logoff();
          }
          this.setUserDetails(event);
        }
      })
    );
  }

  setUserDetails(event): void {
    const userId = event.headers.get('userid');
    const businessId = event.headers.get('businessid')!;
    const authorizedRole = event.headers.get('authorizedRole')!;
    const themecolor = event.headers.get('themecolor')!;

    this.cookieService.set('isLoggedin', !!userId ? 'true' : 'false');
    const isAdmin = authorizedRole !== '4' ? 'true' : 'false';
    const isOwner = authorizedRole === '1' ? 'true' : 'false';
    const isRegularUser = authorizedRole === '4' ? 'true' : 'false';
    const isManager = authorizedRole === '3' ? 'true' : 'false';
    if (!!userId) {
      this.cookieService.set('authorizedRole', authorizedRole);
      this.cookieService.set('userId', userId);
      this.cookieService.set('isAdmin', isAdmin);
      this.cookieService.set('isOwner', isOwner);
      this.cookieService.set('isRegularUser', isRegularUser);
      this.cookieService.set('isManager', isManager);
    }
    if (!!businessId) {
      this.cookieService.set('businessid', businessId);
    }
    if (!!themecolor) {
      this.cookieService.set('themecolor', themecolor);
    }
  }
}
