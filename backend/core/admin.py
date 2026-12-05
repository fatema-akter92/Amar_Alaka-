from django.contrib import admin
from .models import Area, HazardReport, Shelter, CleanupAction

admin.site.register(Area)
admin.site.register(HazardReport)
admin.site.register(Shelter)
admin.site.register(CleanupAction)
