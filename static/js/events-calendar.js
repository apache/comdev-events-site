// Update the calendar page from the json file

// Where to put things
var events = $('#events');
if (!events.length) {
  events = $('<ul id="events"></ul>').appendTo('body');
}

// Fetch
$.ajax({
    type: 'GET',
    url: encodeURI('/js/calendar-DO-NOT-EDIT.json'),
    dataType: 'json',
    success: function (response) {
       events.empty();

       var el = response && response['items'] ? response['items'] : [];
       var reg = /T.*$/;
       var official = /(ApacheCon|Roadshow|Community (O|o)ver Code)/;
       if (el.length > 0) {
          for (var i = 0; i < el.length; i++) {
             var ev = el[i];
             var when = ev.start && (ev.start.dateTime || ev.start.date) ? (ev.start.dateTime || ev.start.date) : '';
             when = when.replace(reg, '');
             if (ev.end) {
               var end = ev.end.dateTime || ev.end.date || '';
               end = end.replace(reg, '');
               if (end && end !== when) {
                  when = when + ' to ' + end;
               }
             }
             var link = null;
             if (ev.description) {
                var line1 = ev.description.split('\n')[0];
                // Strip HTML tags to extract bare URL
                // Google Calendar often wraps URLs in <a href="...">...</a>
                var hrefMatch = line1.match(/href=["']([^"']+)["']/);
                if (hrefMatch) {
                   link = hrefMatch[1].trim();
                } else {
                   var stripped = line1.replace(/<[^>]*>/g, '').trim();
                   if (stripped.match(/^https?:\/\//)) {
                      link = stripped;
                   }
                }
             }

             var isOfficial = Boolean(ev.summary && ev.summary.match(official));
             var $li = $('<li class="event-item"></li>');
             if (isOfficial) {
                $li.addClass('is-official');
             }

             var $main = $('<div class="event-item-main"></div>');
             var $titleWrap = $('<div class="event-item-title"></div>');
             if (link) {
                var $titleLink = $('<a></a>').attr('href', link).text(ev.summary || '');
                if (isOfficial) {
                   $titleLink.wrapInner('<b></b>');
                }
                $titleWrap.append($titleLink);
             } else if (isOfficial) {
                $titleWrap.append($('<b></b>').text(ev.summary || ''));
             } else {
                $titleWrap.text(ev.summary || '');
             }

             if (isOfficial) {
                $titleWrap.append(' ', $('<span class="event-badge">Official ASF Event</span>'));
             }
             $main.append($titleWrap);

             if (ev.description && !link) {
                $main.append($('<div class="event-item-description"></div>').html(ev.description));
             }

             var $meta = $('<div class="event-item-meta"></div>');
             if (when) {
                var $dateSpan = $('<span class="event-item-date"></span>');
                if (ev.htmlLink) {
                   $dateSpan.append($('<a></a>').attr('href', ev.htmlLink).text(when));
                } else {
                   $dateSpan.text(when);
                }
                $meta.append($dateSpan);
             }
             if (ev.location) {
                $meta.append($('<span class="event-item-location"></span>').text(ev.location));
             }

             $li.append($main, $meta);
             events.append($li);
          }
       } else {
          events.append(
            '<li class="event-empty">' +
              '<span>No upcoming events are currently listed in the calendar feed.</span> ' +
              '<a href="/event/calendar.html">View full calendar</a> · ' +
              '<a href="/events/index.html">Browse Community Events</a>' +
            '</li>'
          );
       }
    },
    error: function (response) {
       events.empty();
       events.append('<li class="event-empty"><i>Error loading events</i></li>');
       console.log(response.responseText);
    }
});
