import { HttpStatusCode } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ApiClient } from '@core/api-client';
import { SessionService } from '@core/session.service';
import { MessageService } from '@openng/optimus-ui/api';
import { firstValueFrom } from 'rxjs';
import { appConfig } from '../app.config';

const rejectedCredentials = { detail: 'Wrong email or password.' };

describe('SessionService with the app HTTP setup', () => {
  let httpTestingController: HttpTestingController;
  let messageService: MessageService;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
    httpTestingController = TestBed.inject(HttpTestingController);
    messageService = TestBed.inject(MessageService);
    httpTestingController
      .match('/api/auth/refresh')
      .forEach((request) =>
        request.flush(null, { status: HttpStatusCode.Unauthorized, statusText: 'Unauthorized' }),
      );
    await TestBed.inject(ApplicationInitStatus).donePromise;
    vi.spyOn(messageService, 'add');
  });

  afterEach(() => httpTestingController.verify());

  it('rejects a wrong password without showing an error toast', async () => {
    const login = TestBed.inject(SessionService).login('user@example.com', 'wrong');

    httpTestingController
      .expectOne('/api/auth/login')
      .flush(rejectedCredentials, { status: HttpStatusCode.BadRequest, statusText: 'Bad Request' });

    expect(await login).toBe(false);
    expect(messageService.add).not.toHaveBeenCalled();
  });

  it('shows an error toast when a request outside auth fails', async () => {
    const request = firstValueFrom(TestBed.inject(ApiClient).get('products'));

    httpTestingController.expectOne('/api/products').flush(null, {
      status: HttpStatusCode.InternalServerError,
      statusText: 'Internal Server Error',
    });

    await expect(request).rejects.toBeDefined();
    expect(messageService.add).toHaveBeenCalledOnce();
  });
});
