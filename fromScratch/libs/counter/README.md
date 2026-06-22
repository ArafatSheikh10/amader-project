# Odometer Counter

- https://github.com/HubSpot/odometer

## Documentation

- [odometer](https://github.hubspot.com/odometer/docs/welcome/)

## Html Markup

```html
<div class="counter-wrap mb-30">
	<h3><span class="odometer" data-count="890">00</span>+</h3>
	<p>Happy Customers</p>
</div>
<!--    Slide Bar End    -->
```

## Js Code (Active Menu)

```js
/*------------------------------------
	Odometer Counter
--------------------------------------*/
$('.odometer').appear(function (e) {
	var odo = $(".odometer");
	odo.each(function () {
		var countNumber = $(this).attr("data-count");
		$(this).html(countNumber);
	});
});
```

## Custom

```html
<h3 data-count="100" class="count">0</h3>
```

```js

// Function to start counting animation when section comes into view
function startCountingAnimation() {
    const countingElements = document.querySelectorAll('.count');

    // Loop through each element
    countingElements.forEach(element => {
        const targetCount = parseInt(element.getAttribute('data-count'));
        let currentCount = parseInt(element.textContent); // Start from the current number displayed
        const increment = (targetCount - currentCount) / 100; // adjust the speed of animation by changing the denominator

        console.log("Target Count:", targetCount);
        console.log("Current Count:", currentCount);
        console.log("Increment:", increment);

        // Function to update count
        function updateCount() {
            element.textContent = Math.floor(currentCount);
            if (currentCount < targetCount) {
                currentCount += increment;
                requestAnimationFrame(updateCount);
            } else {
                element.textContent = targetCount;
            }
        }

        // Check if element is in view
        function isInViewport(element) {
            const rect = element.getBoundingClientRect();
            return (
                rect.top >= 0 &&
                rect.left >= 0 &&
                rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
                rect.right <= (window.innerWidth || document.documentElement.clientWidth)
            );
        }

        // Check initially
        if (isInViewport(element)) {
            updateCount();
        }

        // Check when scrolling
        window.addEventListener('scroll', function () {
            if (isInViewport(element)) {
                updateCount();
                // Remove event listener once animation starts to save resources
                window.removeEventListener('scroll', arguments.callee);
            }
        });
    });
}

// Start counting animation when page is loaded
window.addEventListener('load', startCountingAnimation);

```
