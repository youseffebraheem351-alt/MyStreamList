import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TVShowsPageComponent } from './tvshows-page.component';

describe('TVShowsPageComponent', () => {
  let component: TVShowsPageComponent;
  let fixture: ComponentFixture<TVShowsPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TVShowsPageComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TVShowsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
